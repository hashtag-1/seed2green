<?php
// Seed2Greens - Sends the customer to eSewa
require_once __DIR__ . '/includes/esewa.php';

if (!isLoggedIn()) {
    setFlashMessage('Please login to continue payment', 'error');
    redirect('login.php');
}

$order = getOrderById((int) ($_GET['order_id'] ?? 0));
if (!$order || $order['user_id'] != $_SESSION['user_id'] || !canPayWithEsewa($order)) {
    setFlashMessage('This order cannot be paid with eSewa', 'error');
    redirect('orders.php');
}

$fields = esewaStartPayment($order);
if (!is_array($fields)) {
    setFlashMessage($fields, 'error');
    redirect('order-details.php?id=' . $order['id']);
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Redirecting to eSewa - Seed2Greens</title>
    <link rel="icon" type="image/svg+xml" href="img/favicon.svg">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <form id="esewaForm" method="POST" action="<?php echo ESEWA_FORM_URL; ?>" style="max-width: 420px; margin: 100px auto; text-align: center;">
        <?php foreach ($fields as $name => $value): ?>
            <input type="hidden" name="<?php echo $name; ?>" value="<?php echo htmlspecialchars($value); ?>">
        <?php endforeach; ?>
        <h2>Redirecting to eSewa...</h2>
        <button type="submit" class="btn btn-primary">Continue to eSewa</button>
    </form>
    <script>document.getElementById('esewaForm').submit();</script>
</body>
</html>
