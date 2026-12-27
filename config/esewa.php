<?php
/**
 * Seed2Greens - eSewa Payment Gateway Configuration
 * Reads everything from .env (see .env.example) — nothing hardcoded here.
 *
 * Your .env already has (sandbox values, published by eSewa for testing):
 *   ESEWA_ENV=uat
 *   ESEWA_PRODUCT_CODE=EPAYTEST
 *   ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
 *
 * To go live later: set ESEWA_ENV=live and replace ESEWA_PRODUCT_CODE /
 * ESEWA_SECRET_KEY with the values eSewa issues after merchant verification.
 */

// database.php loads .env via loadEnv() — require it so env vars are
// available even if this file is ever included on its own.
require_once __DIR__ . '/database.php';

define('ESEWA_ENV', getenv('ESEWA_ENV') ?: 'uat');
define('ESEWA_PRODUCT_CODE', getenv('ESEWA_PRODUCT_CODE') ?: 'EPAYTEST');
define('ESEWA_SECRET_KEY', getenv('ESEWA_SECRET_KEY') ?: '8gBm/:&EnhH.1/q');

if (ESEWA_ENV === 'live') {
    define('ESEWA_PAYMENT_URL', 'https://epay.esewa.com.np/api/epay/main/v2/form');
    define('ESEWA_STATUS_CHECK_URL', 'https://epay.esewa.com.np/api/epay/transaction/status/');
} else {
    // uat = eSewa's sandbox/test environment
    define('ESEWA_PAYMENT_URL', 'https://rc-epay.esewa.com.np/api/epay/main/v2/form');
    define('ESEWA_STATUS_CHECK_URL', 'https://rc.esewa.com.np/api/epay/transaction/status/');
}

define('APP_BASE_URL', rtrim(getenv('APP_URL') ?: 'http://localhost/ecommerce-website', '/'));
define('ESEWA_SUCCESS_URL', APP_BASE_URL . '/esewa-success.php');
define('ESEWA_FAILURE_URL', APP_BASE_URL . '/esewa-failure.php');