<?php
/**
 * Seed2Greens - eSewa Failure/Cancel Callback
 * eSewa redirects here when the customer cancels or payment fails.
 */

require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

$order_id = isset($_GET['order_id'])
    ? (int)$_GET['order_id']
    : 0;

$order = getOrderById($order_id);

if (
    $order &&
    (int)$order['user_id'] === (int)$_SESSION['user_id'] &&
    $order['payment_status'] !== 'Paid'
) {

    updateOrderPaymentStatus(
        $order_id,
        'Failed'
    );
}

setFlashMessage(
    'Payment was cancelled or failed. You can retry payment from your orders page.',
    'error'
);

redirect('orders.php');