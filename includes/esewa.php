<?php
// Seed2Greens - eSewa ePay v2 payments and refund tracking
require_once __DIR__ . '/functions.php';

define('ESEWA_LIVE', getenv('ESEWA_ENV') === 'live');
define('ESEWA_PRODUCT_CODE', getenv('ESEWA_PRODUCT_CODE') ?: (ESEWA_LIVE ? '' : 'EPAYTEST'));
// The fallback is eSewa's published sandbox key. Live mode has no fallback.
define('ESEWA_SECRET_KEY', getenv('ESEWA_SECRET_KEY') ?: (ESEWA_LIVE ? '' : '8gBm/:&EnhH.1/q'));
define('ESEWA_FORM_URL', ESEWA_LIVE
    ? 'https://epay.esewa.com.np/api/epay/main/v2/form'
    : 'https://rc-epay.esewa.com.np/api/epay/main/v2/form');
define('ESEWA_STATUS_URL', getenv('ESEWA_STATUS_URL') ?: (ESEWA_LIVE
    ? 'https://epay.esewa.com.np/api/epay/transaction/status/'
    : 'https://rc.esewa.com.np/api/epay/transaction/status/'));

const REFUND_STEPS = [
    'Requested'  => ['Processing', 'Rejected'],
    'Processing' => ['Refunded', 'Rejected'],
];

function appUrl() {
    if (getenv('APP_URL')) {
        return rtrim(getenv('APP_URL'), '/');
    }
    $https = ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https' || !empty($_SERVER['HTTPS']);
    return ($https ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'];
}

// eSewa orders paid through the gateway (older ones have an uploaded receipt)
function isEsewaOrder($order) {
    return $order['payment_method'] === 'eSewa' && empty($order['receipt_type']);
}

function canPayWithEsewa($order) {
    return isEsewaOrder($order) && $order['payment_status'] !== 'Paid' && $order['status'] !== 'Cancelled';
}

function esewaAmount($amount) {
    return rtrim(rtrim(number_format((float) $amount, 2, '.', ''), '0'), '.');
}

function esewaSign($message) {
    return base64_encode(hash_hmac('sha256', $message, ESEWA_SECRET_KEY, true));
}

// Returns the signed reply from the success URL, or null if it is not genuine
function esewaDecodeReply($encoded) {
    $json = base64_decode((string) $encoded, true);
    $data = $json ? json_decode($json, true) : null;
    if (!is_array($data) || !is_string($data['signed_field_names'] ?? null) || !is_string($data['signature'] ?? null)) {
        return null;
    }
    $parts = [];
    foreach (explode(',', $data['signed_field_names']) as $field) {
        $value = $data[$field] ?? '';
        // Sign numbers exactly as written: PHP would turn 100.0 into "100"
        if ((is_int($value) || is_float($value)) && preg_match('/"' . preg_quote($field, '/') . '"\s*:\s*([0-9.]+)/', $json, $m)) {
            $value = $m[1];
        }
        $parts[] = $field . '=' . $value;
    }
    return hash_equals(esewaSign(implode(',', $parts)), $data['signature']) ? $data : null;
}

function esewaFetchStatus($uuid, $total) {
    $url = ESEWA_STATUS_URL . '?' . http_build_query([
        'product_code' => ESEWA_PRODUCT_CODE,
        'total_amount' => esewaAmount($total),
        'transaction_uuid' => $uuid,
    ]);
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
    $body = curl_exec($ch);
    $reply = $body === false ? null : json_decode($body, true);
    if (empty($reply['status'])) {
        error_log('eSewa status check failed for ' . $uuid . ': ' . curl_error($ch));
        return null;
    }
    return $reply;
}

function esewaAttempts($order_id) {
    global $db;
    $stmt = $db->prepare('SELECT * FROM esewa_attempts WHERE order_id = ? ORDER BY created_at DESC');
    $stmt->execute([$order_id]);
    return $stmt->fetchAll();
}

// Asks eSewa about every attempt and updates the order. Only this function
// marks an order as paid. Returns false if eSewa could not be reached.
function esewaSync($order_id) {
    global $db;
    $order = getOrderById($order_id);
    $reached = true;

    foreach (esewaAttempts($order_id) as $attempt) {
        $reply = esewaFetchStatus($attempt['transaction_uuid'], $order['total_amount']);
        if (!$reply) {
            $reached = false;
            continue;
        }
        $status = substr($reply['status'], 0, 30);
        $ref = $reply['ref_id'] ?? $reply['refId'] ?? null;
        $db->prepare('UPDATE esewa_attempts SET status = ?, ref_id = ? WHERE transaction_uuid = ?')
           ->execute([$status, $ref, $attempt['transaction_uuid']]);

        if (in_array($status, ['COMPLETE', 'FULL_REFUND', 'PARTIAL_REFUND'], true)) {
            $db->prepare("UPDATE orders SET payment_status = 'Paid', esewa_ref_id = ?,
                          status = CASE WHEN status = 'Pending' THEN 'Confirmed' ELSE status END
                          WHERE id = ? AND payment_status <> 'Paid'")
               ->execute([$ref, $order_id]);
            if ($order['status'] === 'Cancelled') {
                requestRefund($order_id, 'Paid after the order was cancelled');
            }
        }
        if ($status === 'FULL_REFUND') {
            $db->prepare("UPDATE orders SET refund_status = 'Refunded', refund_updated_at = CURRENT_TIMESTAMP WHERE id = ?")
               ->execute([$order_id]);
        } elseif ($status === 'PARTIAL_REFUND') {
            $db->prepare("UPDATE orders SET refund_status = 'Processing', refund_note = 'eSewa reports a partial refund',
                          refund_updated_at = CURRENT_TIMESTAMP WHERE id = ? AND refund_status <> 'Refunded'")
               ->execute([$order_id]);
        }
    }
    return $reached;
}

// Creates a new attempt and returns the form fields, or an error message
function esewaStartPayment($order) {
    global $db;
    if (!ESEWA_SECRET_KEY || !ESEWA_PRODUCT_CODE) {
        return 'eSewa is not configured.';
    }
    // Never take a second payment while an earlier one may have gone through
    if (esewaAttempts($order['id'])) {
        if (!esewaSync($order['id'])) {
            return 'eSewa could not be reached to check your earlier attempt. Please try again shortly.';
        }
        if (getOrderById($order['id'])['payment_status'] === 'Paid') {
            return 'This order is already paid.';
        }
        foreach (esewaAttempts($order['id']) as $attempt) {
            if (in_array($attempt['status'], ['PENDING', 'AMBIGUOUS'], true)) {
                return 'An earlier payment is still being processed by eSewa. Please check again in a few minutes.';
            }
        }
    }

    $uuid = $order['id'] . '-' . bin2hex(random_bytes(6));
    $db->prepare('INSERT INTO esewa_attempts (transaction_uuid, order_id) VALUES (?, ?)')->execute([$uuid, $order['id']]);
    $db->prepare("UPDATE orders SET payment_status = 'Pending' WHERE id = ?")->execute([$order['id']]);

    $total = esewaAmount($order['total_amount']);
    return [
        'amount' => esewaAmount($order['total_amount'] - $order['delivery_fee']),
        'tax_amount' => '0',
        'product_service_charge' => '0',
        'product_delivery_charge' => esewaAmount($order['delivery_fee']),
        'total_amount' => $total,
        'transaction_uuid' => $uuid,
        'product_code' => ESEWA_PRODUCT_CODE,
        'success_url' => appUrl() . '/esewa-success.php',
        'failure_url' => appUrl() . '/esewa-failure.php?order_id=' . $order['id'],
        'signed_field_names' => 'total_amount,transaction_uuid,product_code',
        'signature' => esewaSign("total_amount=$total,transaction_uuid=$uuid,product_code=" . ESEWA_PRODUCT_CODE),
    ];
}

// Only paid eSewa orders, and only once
function requestRefund($order_id, $reason) {
    global $db;
    $stmt = $db->prepare("UPDATE orders SET refund_status = 'Requested', refund_reason = ?, refund_updated_at = CURRENT_TIMESTAMP
                          WHERE id = ? AND payment_method = 'eSewa' AND payment_status = 'Paid' AND refund_status = 'None'");
    $stmt->execute([$reason, $order_id]);
    return $stmt->rowCount() === 1;
}

// Admin step: Requested -> Processing -> Refunded, or Rejected
function updateRefund($order, $new_status, $note, $reference) {
    global $db;
    if (!in_array($new_status, REFUND_STEPS[$order['refund_status']] ?? [], true)) {
        return 'That refund step is not allowed.';
    }
    if ($new_status === 'Refunded' && $reference === '') {
        return 'Enter the eSewa refund reference before marking it refunded.';
    }
    $stmt = $db->prepare('UPDATE orders SET refund_status = ?, refund_note = ?, refund_reference = ?,
                          refund_updated_at = CURRENT_TIMESTAMP WHERE id = ? AND refund_status = ?');
    $stmt->execute([$new_status, $note, substr($reference, 0, 100), $order['id'], $order['refund_status']]);
    return $stmt->rowCount() === 1 ? true : 'The refund changed in the meantime. Reload the page.';
}
