<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Penyedia pembayaran
    |--------------------------------------------------------------------------
    | Driver yang didukung: "midtrans" (Snap). Tidak ada kredensial yang
    | ditulis di kode — semuanya dari .env. Tanpa server key, checkout akan
    | menolak dengan pesan konfigurasi (tidak pernah menganggap lunas).
    |
    | Mode sandbox: MIDTRANS_IS_PRODUCTION=false
    |   Server key sandbox: https://dashboard.sandbox.midtrans.com -> Settings -> Access Keys
    */
    'driver' => env('PAYMENT_DRIVER', 'midtrans'),

    'midtrans' => [
        'server_key' => env('MIDTRANS_SERVER_KEY'),
        'client_key' => env('MIDTRANS_CLIENT_KEY'),
        'is_production' => filter_var(env('MIDTRANS_IS_PRODUCTION', false), FILTER_VALIDATE_BOOL),
        'snap_sandbox_url' => 'https://app.sandbox.midtrans.com/snap/v1',
        'snap_production_url' => 'https://app.midtrans.com/snap/v1',
        'api_sandbox_url' => 'https://api.sandbox.midtrans.com/v2',
        'api_production_url' => 'https://api.midtrans.com/v2',
        'snap_js_sandbox' => 'https://app.sandbox.midtrans.com/snap/snap.js',
        'snap_js_production' => 'https://app.midtrans.com/snap/snap.js',
        'expiry_hours' => (int) env('PAYMENT_EXPIRY_HOURS', 24),
    ],
];
