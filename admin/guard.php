<?php
// Seed2Greens - Admin Auth Guard
// Checks admin authentication
require_once __DIR__ . '/../includes/auth.php';

if (isAdminLoggedIn()) {
    return;
}

redirect('login.php');
