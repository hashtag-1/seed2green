<?php
// Single entry point for Vercel: maps the requested URL to the matching page.
$root = dirname(__DIR__);
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

if ($path === '/admin') {
    header('Location: /admin/');
    exit;
}
if ($path === '/') {
    $path = '/index.php';
} elseif ($path === '/admin/') {
    $path = '/admin/login.php';
}

// Only pages in the project root and admin/ can be requested.
if (!preg_match('#^/(admin/)?[a-z0-9-]+\.php$#i', $path) || !is_file($root . $path)) {
    http_response_code(404);
    exit('Page not found');
}

$_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'] = $path;
chdir(dirname($root . $path));
require $root . $path;
