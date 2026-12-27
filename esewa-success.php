<?php
/**
 * Seed2Greens - eSewa Success Callback
 *
 * eSewa redirects here with a base64 encoded "data" query parameter.
 *
 * We:
 * 1. Decode the response.
 * 2. Verify the HMAC signature.
 * 3. Check the payment status directly with eSewa.
 * 4. Only then mark the order as Paid.
 */

require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/esewa-functions.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

if (!isset($_GET['data'])) {

    setFlashMessage(
        'Invalid payment response from eSewa',
        'error'
    );

    redirect('orders.php');
}

$decoded = json_decode(
    base64_decode($_GET['data']),
    true
);

if (!$decoded || !esewaVerifySignature($decoded)) {

    setFlashMessage(
        'Payment signature verification failed',
        'error'
    );

    redirect('orders.php');
}

if (($decoded['status'] ?? '') !== 'COMPLETE') {

    setFlashMessage(
        'Payment was not completed',
        'error'
    );

    redirect('orders.php');
}

// transaction_uuid was generated as "{order_id}-{timestamp}"

$transaction_uuid = $decoded['transaction_uuid'];

$order_id = (int)strtok(
    $transaction_uuid,
    '-'
);

$order = getOrderById($order_id);

if (
    !$order ||
    $order['transaction_uuid'] !== $transaction_uuid ||
    (int)$order['user_id'] !== (int)$_SESSION['user_id']
) {

    setFlashMessage(
        'Order could not be matched to this payment',
        'error'
    );

    redirect('orders.php');
}

if ($order['payment_status'] === 'Paid') {

    setFlashMessage(
        'This order is already marked as paid',
        'success'
    );

    redirect('orders.php');
}

// Independent server-to-server confirmation

$statusData = esewaCheckTransactionStatus(
    $order['total_amount'],
    $transaction_uuid
);

if (
    $statusData &&
    ($statusData['status'] ?? '') === 'COMPLETE'
) {

    updateOrderPaymentStatus(
        $order_id,
        'Paid',
        $decoded['transaction_code'] ?? null,
        $decoded['ref_id'] ?? null
    );

    updateOrderStatus(
        $order_id,
        'Confirmed'
    );

    setFlashMessage(
        'Payment successful via eSewa! Your order is confirmed.',
        'success'
    );

} else {

    updateOrderPaymentStatus(
        $order_id,
        'Failed'
    );

    setFlashMessage(
        'We could not verify your payment with eSewa. Please try again or contact support.',
        'error'
    );
}

redirect('orders.php');