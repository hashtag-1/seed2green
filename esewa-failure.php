<?php
// Seed2Greens - eSewa sends the customer here on cancel, failure or pending
require_once __DIR__ . '/includes/esewa.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

$order = getOrderById((int) ($_GET['order_id'] ?? 0));
if (!$order || $order['user_id'] != $_SESSION['user_id']) {
    redirect('orders.php');
}

esewaSync($order['id']);
$order = getOrderById($order['id']);

if ($order['payment_status'] === 'Paid') {
    setFlashMessage('Payment received through eSewa.', 'success');
} else {
    $db->prepare("UPDATE orders SET payment_status = 'Failed' WHERE id = ? AND payment_status <> 'Paid'")->execute([$order['id']]);
    setFlashMessage('Payment was not completed. You can try again from this page.', 'error');
}
redirect('order-details.php?id=' . $order['id']);
