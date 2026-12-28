<?php
// Seed2Greens - Order Details Page
$page_title = 'Order Details - Seed2Greens';
require_once __DIR__ . '/includes/esewa.php';

if (!isLoggedIn()) {
    setFlashMessage('Please login to view order details', 'error');
    redirect('login.php');
}

if (!isset($_GET['id'])) {
    redirect('orders.php');
}

$order_id = (int)$_GET['id'];
$order = getOrderById($order_id);

if (!$order || $order['user_id'] != $_SESSION['user_id']) {
    setFlashMessage('Order not found', 'error');
    redirect('orders.php');
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    if (!validateCsrfToken($_POST['csrf_token'] ?? '')) {
        setFlashMessage('Invalid request. Please try again.', 'error');
    } elseif (isset($_POST['check_payment'])) {
        $reached = esewaSync($order_id);
        setFlashMessage($reached ? 'Status updated from eSewa.' : 'eSewa could not be reached. Please try again.', $reached ? 'success' : 'error');
    } elseif (isset($_POST['request_refund'])) {
        $reason = trim($_POST['reason'] ?? '');
        if ($reason !== '' && requestRefund($order_id, substr($reason, 0, 500))) {
            setFlashMessage('Refund requested. You can follow its status here.', 'success');
        } else {
            setFlashMessage('Enter a reason. Refunds are only for paid eSewa orders, once.', 'error');
        }
    }
    redirect('order-details.php?id=' . $order_id);
}

$page_title = 'Order #' . str_pad($order_id, 4, '0', STR_PAD_LEFT) . ' - Seed2Greens';
$order_items = getOrderItems($order_id);
?>

<?php include __DIR__ . '/includes/header.php'; ?>

<div class="section">
    <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; flex-wrap: wrap; gap: 15px;">
            <h1 class="section-title" style="margin-bottom: 0; text-align: left;">Order Details</h1>
            <a href="orders.php" class="btn btn-secondary"><i class="fas fa-arrow-left"></i> Back to Orders</a>
        </div>
        
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 30px;">
            <!-- Order Items -->
            <div>
                <div class="cart-summary" style="margin-bottom: 20px;">
                    <h3 style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--primary);">Order Items</h3>
                    
                    <?php foreach ($order_items as $item): ?>
                        <div class="checkout-item">
                            <div class="checkout-item-image">
                                <img src="img/<?php echo getProductImage($item); ?>" alt="<?php echo sanitize($item['product_name']); ?>">
                            </div>
                            <div class="checkout-item-info" style="flex: 1;">
                                <h4><?php echo sanitize($item['product_name']); ?></h4>
                                <span><?php echo $item['quantity']; ?> x Rs. <?php echo number_format($item['price'], 2); ?></span>
                            </div>
                            <div style="font-weight: 600;">
                                Rs. <?php echo number_format($item['quantity'] * $item['price'], 2); ?>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
            
            <!-- Order Info -->
            <div>
                <div class="cart-summary" style="margin-bottom: 20px;">
                    <h3 style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--primary);">Order Information</h3>
                    
                    <div class="cart-summary-row">
                        <span class="label">Order ID</span>
                        <span class="value">#<?php echo str_pad($order['id'], 4, '0', STR_PAD_LEFT); ?></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Date</span>
                        <span class="value"><?php echo date('M d, Y', strtotime($order['order_date'])); ?></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Status</span>
                        <span class="value"><span class="status status-<?php echo strtolower($order['status']); ?>"><?php echo sanitize($order['status']); ?></span></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Payment</span>
                        <span class="value"><?php echo sanitize($order['payment_method']); ?></span>
                    </div>
                </div>
                
                <div class="cart-summary" style="margin-bottom: 20px;">
                    <h3 style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--primary);">Shipping Address</h3>
                    
                    <div class="cart-summary-row">
                        <span class="label">Name</span>
                        <span class="value"><?php echo sanitize($order['customer_name']); ?></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Phone</span>
                        <span class="value"><?php echo sanitize($order['customer_phone']); ?></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Address</span>
                        <span class="value"><?php echo sanitize($order['customer_address']); ?></span>
                    </div>
                </div>
                
                <?php if (isEsewaOrder($order)): ?>
                <div class="cart-summary" style="margin-bottom: 20px;">
                    <h3 style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--primary);">eSewa Payment</h3>
                    <div class="cart-summary-row"><span class="label">Payment</span><span class="value"><?php echo sanitize($order['payment_status']); ?></span></div>
                    <?php if ($order['esewa_ref_id']): ?>
                        <div class="cart-summary-row"><span class="label">eSewa ref</span><span class="value"><?php echo sanitize($order['esewa_ref_id']); ?></span></div>
                    <?php endif; ?>
                    <?php if ($order['refund_status'] !== 'None'): ?>
                        <div class="cart-summary-row"><span class="label">Refund</span><span class="value"><?php echo sanitize($order['refund_status']); ?></span></div>
                        <?php if ($order['refund_note']): ?><p><?php echo sanitize($order['refund_note']); ?></p><?php endif; ?>
                        <?php if ($order['refund_reference']): ?>
                            <div class="cart-summary-row"><span class="label">Refund ref</span><span class="value"><?php echo sanitize($order['refund_reference']); ?></span></div>
                        <?php endif; ?>
                    <?php endif; ?>

                    <?php if (canPayWithEsewa($order)): ?>
                        <a href="esewa-pay.php?order_id=<?php echo $order_id; ?>" class="btn btn-primary" style="width: 100%; text-align: center; margin-bottom: 10px;">Pay with eSewa</a>
                    <?php endif; ?>
                    <form method="POST" action="">
                        <input type="hidden" name="csrf_token" value="<?php echo generateCsrfToken(); ?>">
                        <button type="submit" name="check_payment" class="btn btn-secondary btn-sm">Check payment status</button>
                    </form>
                    <?php if ($order['payment_status'] === 'Paid' && $order['refund_status'] === 'None'): ?>
                        <form method="POST" action="" style="margin-top: 15px;">
                            <input type="hidden" name="csrf_token" value="<?php echo generateCsrfToken(); ?>">
                            <div class="form-group">
                                <label for="reason">Reason for refund</label>
                                <textarea id="reason" name="reason" maxlength="500" required></textarea>
                            </div>
                            <button type="submit" name="request_refund" class="btn btn-danger btn-sm">Request refund</button>
                        </form>
                    <?php endif; ?>
                </div>
                <?php endif; ?>

                <div class="cart-summary">
                    <h3 style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--primary);">Payment Summary</h3>
                    
                    <div class="cart-summary-row">
                        <span class="label">Subtotal</span>
                        <span class="value">Rs. <?php echo number_format($order['total_amount'] - $order['delivery_fee'], 2); ?></span>
                    </div>
                    <div class="cart-summary-row">
                        <span class="label">Delivery Fee</span>
                        <span class="value">Rs. <?php echo number_format($order['delivery_fee'], 2); ?></span>
                    </div>
                    <div class="cart-summary-row total">
                        <span class="label">Total</span>
                        <span class="value">Rs. <?php echo number_format($order['total_amount'], 2); ?></span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
