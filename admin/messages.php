<?php
// Seed2Greens - Messages sent through the contact form
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

require_once __DIR__ . '/guard.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!validateCsrfToken($_POST['csrf_token'] ?? '')) {
        setFlashMessage('Invalid security token. Please try again.', 'error');
    } elseif (isset($_POST['delete_message'])) {
        $db->prepare("DELETE FROM contact_messages WHERE id = ?")->execute([(int)$_POST['message_id']]);
        setFlashMessage('Message deleted');
    }
    redirect('messages.php');
}

$messages = [];
$load_error = false;
try {
    $messages = $db->query("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200")->fetchAll();
} catch (PDOException $e) {
    $load_error = true;
}

$page_title = 'Messages - Seed2Greens Admin';
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link rel="icon" type="image/svg+xml" href="../img/favicon.svg?v=2">
    <link rel="stylesheet" href="../assets/css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="admin-layout">
        <div class="admin-sidebar-overlay" id="sidebarOverlay"></div>
        
        <aside class="admin-sidebar" id="adminSidebar">
            <div class="admin-sidebar-header">
                <h2><i class="fas fa-leaf"></i> Seed2Greens</h2>
            </div>
            <ul class="admin-nav">
                <li><a href="dashboard.php"><i class="fas fa-tachometer-alt"></i> Dashboard</a></li>
                <li><a href="orders.php"><i class="fas fa-shopping-bag"></i> Orders</a></li>
                <li><a href="messages.php" class="active"><i class="fas fa-envelope"></i> Messages</a></li>
                <li><a href="customers.php"><i class="fas fa-users"></i> Customers</a></li>
                <li><a href="products.php"><i class="fas fa-box"></i> Products</a></li>
                <li><a href="categories.php"><i class="fas fa-list"></i> Categories</a></li>
                <li><a href="reviews.php"><i class="fas fa-star"></i> Reviews</a></li>
                <li><a href="settings.php"><i class="fas fa-user-cog"></i> Account Settings</a></li>
                <li><a href="../index.php" target="_blank"><i class="fas fa-external-link-alt"></i> View Site</a></li>
                <li><form method="POST" action="logout.php" style="display: inline;"><input type="hidden" name="csrf_token" value="<?php echo generateCsrfToken(); ?>"><button type="submit" name="logout" style="background: none; border: none; color: inherit; cursor: pointer; font-size: inherit; padding: 0; width: 100%; text-align: left;"><i class="fas fa-sign-out-alt"></i> Logout</button></form></li>
            </ul>
        </aside>
        
        <div class="admin-main">
            <header class="admin-header">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <button class="admin-mobile-toggle" id="mobileToggle"><i class="fas fa-bars"></i></button>
                    <h2>Messages</h2>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <form method="POST" action="logout.php" style="display: inline;"><input type="hidden" name="csrf_token" value="<?php echo generateCsrfToken(); ?>"><button type="submit" name="logout" class="btn btn-secondary btn-sm">Logout</button></form>
                </div>
            </header>
            
            <main class="admin-content">
                <?php if ($flash = getFlashMessage()): ?>
                    <div class="flash-message flash-<?php echo sanitize($flash['type']); ?>" style="border-radius: 8px; margin-bottom: 20px; padding: 12px;">
                        <?php echo sanitize($flash['message']); ?>
                    </div>
                <?php endif; ?>

                <?php if ($load_error): ?>
                    <div class="admin-card">Messages could not be loaded. Run database/contact_messages.sql in Supabase.</div>
                <?php elseif (!$messages): ?>
                    <div class="admin-card">No messages yet.</div>
                <?php endif; ?>

                <?php foreach ($messages as $m): ?>
                    <div class="admin-card" style="margin-bottom: 15px; overflow-wrap: anywhere;">
                        <h3><?php echo sanitize($m['subject']); ?></h3>
                        <p style="color: var(--text-light);">
                            <?php echo sanitize($m['name']); ?> &middot;
                            <a href="mailto:<?php echo sanitize($m['email']); ?>"><?php echo sanitize($m['email']); ?></a> &middot;
                            <?php echo date('M d, Y', strtotime($m['created_at'])); ?>
                        </p>
                        <p style="margin: 10px 0; white-space: pre-wrap;"><?php echo sanitize($m['message']); ?></p>
                        <form method="POST" action="messages.php" onsubmit="return confirm('Delete this message?');">
                            <input type="hidden" name="csrf_token" value="<?php echo generateCsrfToken(); ?>">
                            <input type="hidden" name="message_id" value="<?php echo (int)$m['id']; ?>">
                            <button type="submit" name="delete_message" class="btn btn-danger btn-sm">Delete</button>
                        </form>
                    </div>
                <?php endforeach; ?>
            </main>
        </div>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const toggle = document.getElementById('mobileToggle');
            const sidebar = document.getElementById('adminSidebar');
            const overlay = document.getElementById('sidebarOverlay');

            if (toggle && sidebar && overlay) {
                toggle.addEventListener('click', function() {
                    sidebar.classList.toggle('active');
                    overlay.classList.toggle('active');
                });

                overlay.addEventListener('click', function() {
                    sidebar.classList.remove('active');
                    overlay.classList.remove('active');
                });
            }
        });
    </script>
</body>
</html>
