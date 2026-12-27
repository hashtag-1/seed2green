<?php
/**
 * Seed2Greens - eSewa Payment Initiation
 * The order has already been created (status=Pending, payment_status=Pending)
 * by checkout.php. This page builds the signed eSewa form and auto-submits it.
 */

require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/esewa-functions.php';

if (!isLoggedIn()) {
    setFlashMessage('Please login to continue payment', 'error');
    redirect('login.php');
}

$order_id = isset($_GET['order_id']) ? (int)$_GET['order_id'] : 0;

$order = getOrderById($order_id);

if (!$order || (int)$order['user_id'] !== (int)$_SESSION['user_id']) {
    setFlashMessage('Invalid order', 'error');
    redirect('cart.php');
}

if ($order['payment_status'] === 'Paid') {
    setFlashMessage('This order has already been paid for', 'success');
    redirect('orders.php');
}

// eSewa requires:
// amount + tax_amount + product_service_charge + product_delivery_charge
// = total_amount

$delivery_fee = (float)$order['delivery_fee'];

$amount = (float)$order['total_amount'] - $delivery_fee;

$tax_amount = 0;

$product_service_charge = 0;

$product_delivery_charge = $delivery_fee;

$total_amount = (float)$order['total_amount'];

$transaction_uuid = $order['transaction_uuid'];

$product_code = ESEWA_PRODUCT_CODE;

$signature = esewaGenerateSignature(
    $total_amount,
    $transaction_uuid,
    $product_code
);

$page_title = 'Redirecting to eSewa - Seed2Greens';
?>

<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <title><?php echo $page_title; ?></title>

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <link
        rel="stylesheet"
        href="assets/css/style.css"
    >

</head>

<body>

    <div
        style="
            max-width:420px;
            margin:100px auto;
            text-align:center;
            font-family:sans-serif;
        "
    >

        <h2>Redirecting to eSewa...</h2>

        <p>Please wait, do not close this window.</p>

    </div>


    <form
        id="esewaForm"
        action="<?php echo ESEWA_PAYMENT_URL; ?>"
        method="POST"
    >

        <input
            type="hidden"
            name="amount"
            value="<?php echo htmlspecialchars($amount); ?>"
        >

        <input
            type="hidden"
            name="tax_amount"
            value="<?php echo htmlspecialchars($tax_amount); ?>"
        >

        <input
            type="hidden"
            name="total_amount"
            value="<?php echo htmlspecialchars($total_amount); ?>"
        >

        <input
            type="hidden"
            name="transaction_uuid"
            value="<?php echo htmlspecialchars($transaction_uuid); ?>"
        >

        <input
            type="hidden"
            name="product_code"
            value="<?php echo htmlspecialchars($product_code); ?>"
        >

        <input
            type="hidden"
            name="product_service_charge"
            value="<?php echo htmlspecialchars($product_service_charge); ?>"
        >

        <input
            type="hidden"
            name="product_delivery_charge"
            value="<?php echo htmlspecialchars($product_delivery_charge); ?>"
        >

        <input
            type="hidden"
            name="success_url"
            value="<?php echo htmlspecialchars(ESEWA_SUCCESS_URL); ?>"
        >

        <input
            type="hidden"
            name="failure_url"
            value="<?php echo htmlspecialchars(ESEWA_FAILURE_URL . '?order_id=' . $order_id); ?>"
        >

        <input
            type="hidden"
            name="signed_field_names"
            value="total_amount,transaction_uuid,product_code"
        >

        <input
            type="hidden"
            name="signature"
            value="<?php echo htmlspecialchars($signature); ?>"
        >

        <noscript>

            <button type="submit">
                Click here to continue to eSewa
            </button>

        </noscript>

    </form>


    <script src="assets/js/esewa.js"></script>

</body>

</html>