<?php
/**
 * Seed2Greens - eSewa Helper Functions
 * Implements eSewa ePay v2 signature generation & verification (HMAC-SHA256).
 */

require_once __DIR__ . '/../config/esewa.php';

/**
 * Build the HMAC-SHA256 signature eSewa requires on the outbound payment form.
 * eSewa's rule: message = "field1=value1,field2=value2,..." in the exact
 * order listed by signed_field_names, then base64(hmac_sha256(message, secret)).
 */
function esewaGenerateSignature($total_amount, $transaction_uuid, $product_code) {
    $message = "total_amount={$total_amount},transaction_uuid={$transaction_uuid},product_code={$product_code}";
    $hash = hash_hmac('sha256', $message, ESEWA_SECRET_KEY, true);
    return base64_encode($hash);
}

/**
 * Verify the signature eSewa sends back in the base64 "data" payload on
 * success_url. Rebuilds the message using signed_field_names so it works
 * even if eSewa changes which fields are signed.
 */
function esewaVerifySignature(array $data) {
    if (empty($data['signed_field_names']) || empty($data['signature'])) {
        return false;
    }

    $fields = explode(',', $data['signed_field_names']);
    $parts = [];

    foreach ($fields as $field) {
        $field = trim($field);
        $parts[] = $field . '=' . ($data[$field] ?? '');
    }

    $message = implode(',', $parts);

    $expected = base64_encode(
        hash_hmac('sha256', $message, ESEWA_SECRET_KEY, true)
    );

    return hash_equals($expected, $data['signature']);
}

/**
 * Transaction UUID must be unique per attempt.
 * Prefixing with the order id lets esewa-success.php recover
 * which order a callback belongs to.
 */
function esewaGenerateTransactionUuid($order_id) {
    return $order_id . '-' . time();
}

/**
 * Double-check payment status directly against eSewa's server-side
 * status check API.
 */
function esewaCheckTransactionStatus($total_amount, $transaction_uuid) {

    $url = ESEWA_STATUS_CHECK_URL
        . '?product_code=' . urlencode(ESEWA_PRODUCT_CODE)
        . '&total_amount=' . urlencode($total_amount)
        . '&transaction_uuid=' . urlencode($transaction_uuid);

    $ch = curl_init($url);

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);

    $response = curl_exec($ch);
    $error = curl_error($ch);

    curl_close($ch);

    if ($response === false) {
        error_log('eSewa status check failed: ' . $error);
        return null;
    }

    return json_decode($response, true);
}