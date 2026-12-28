<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\LicenseApiController;
use App\Http\Controllers\PaymentWebhookController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'app');
Route::match(['get', 'post'], '/auth', AuthController::class)->name('auth');
// Keep old bookmarks working while the Laravel app is the only entry point.
Route::redirect('/dist', '/', 302);
Route::redirect('/dist/{path}', '/', 302)->where('path', '.*');

/* ---------------- toko / halaman produk ---------------- */
Route::view('/toko', 'store')->name('store');
Route::view('/install', 'store', ['page' => 'install']);
Route::view('/akun', 'store', ['page' => 'account']);
Route::get('/download/apk', [AccountController::class, 'downloadApk'])->name('apk.download');

/* ---------------- akun (sesi login) ---------------- */
Route::prefix('account')->middleware('auth')->group(function () {
    Route::get('state', [AccountController::class, 'state']);
    Route::get('license/{license}/key', [AccountController::class, 'revealKey']);
    Route::post('license/{license}/devices/{device}/revoke', [AccountController::class, 'revokeDevice']);
    Route::post('license/{license}/transfer', [AccountController::class, 'transferDevice']);
    Route::get('license/{license}/validate', [AccountController::class, 'validateLicense']);
});

/* ---------------- checkout ---------------- */
Route::middleware('auth')->prefix('checkout')->group(function () {
    Route::post('/', [CheckoutController::class, 'store']);
    Route::get('{order}', [CheckoutController::class, 'show']);
});

/* ---------------- API lisensi (dipanggil aplikasi Android) ---------------- */
Route::prefix('api/license')->middleware('throttle:' . config('license.rate_limit', 30) . ',1')->group(function () {
    Route::post('activate', [LicenseApiController::class, 'activate']);
    Route::post('validate', [LicenseApiController::class, 'validateKey']);
    Route::get('public-key', [LicenseApiController::class, 'publicKey']);
});

/* ---------------- webhook pembayaran (tanpa CSRF, lihat bootstrap/app.php) ---------------- */
Route::post('webhooks/midtrans', [PaymentWebhookController::class, 'midtrans'])->name('webhooks.midtrans');
