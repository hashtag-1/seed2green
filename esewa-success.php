<?php
// Seed2Greens - eSewa sends the customer here after paying
require_once __DIR__ . '/includes/esewa.php';

$data = esewaDecodeReply($_GET['data'] ?? '');
$stmt = $db->prepare('SELECT order_id FROM esewa_attempts WHERE transaction_uuid = ?');
$stmt->execute([(string) ($data['transaction_uuid'] ?? '')]);
$order_id = $stmt->fetchColumn();

if (!$data || !$order_id) {
    setFlashMessage('The payment reply from eSewa could not be verified. Open your order to check its status.', 'error');
    redirect('orders.php');
}

// The reply only says which order to check. eSewa's status API decides.
esewaSync($order_id);

if (getOrderById($order_id)['payment_status'] === 'Paid') {
    setFlashMessage('Payment received through eSewa.', 'success');
} else {
    setFlashMessage('eSewa has not confirmed the payment yet. Use "Check payment status" in a few minutes.', 'error');
}
redirect('order-details.php?id=' . $order_id);
