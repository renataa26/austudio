<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Produk yang dijual
    |--------------------------------------------------------------------------
    | Harga dalam rupiah (bilangan bulat). Ubah di .env tanpa menyentuh kode.
    */
    'product' => [
        'slug' => 'au-studio',
        'name' => env('PRODUCT_NAME', 'AU Studio'),
        'price' => (int) env('PRODUCT_PRICE', 49000),
        'currency' => 'IDR',
        'max_devices' => (int) env('LICENSE_MAX_DEVICES', 2),
        // null = seumur hidup. Isi hari jika ingin lisensi berjangka.
        'duration_days' => env('LICENSE_DURATION_DAYS') ? (int) env('LICENSE_DURATION_DAYS') : null,
    ],

    /*
    |--------------------------------------------------------------------------
    | Kunci lisensi
    |--------------------------------------------------------------------------
    | Kunci asli hanya ditampilkan sekali ke pemilik (dan bisa dilihat lagi dari
    | halaman akun lewat enkripsi Laravel). Di database hanya tersimpan hash
    | HMAC-SHA256 dengan pepper ini. JANGAN ganti pepper setelah ada lisensi
    | terbit — hash lama tidak akan cocok lagi.
    */
    'key' => [
        'pepper' => env('LICENSE_KEY_PEPPER') ?: env('APP_KEY'),
        'prefix' => env('LICENSE_KEY_PREFIX', 'MOON'),
        'groups' => 4,
        'group_len' => 4,
        'alphabet' => '0123456789ABCDEFGHJKMNPQRSTVWXYZ', // Crockford base32, tanpa I L O U
    ],

    /*
    |--------------------------------------------------------------------------
    | Kebijakan luring (offline) & sewa validasi
    |--------------------------------------------------------------------------
    | Server menerbitkan "lease" bertanda tangan RSA berisi status lisensi dan
    | perangkat. Aplikasi hanya boleh terbuka luring selama lease belum
    | kedaluwarsa. Semakin kecil nilainya, semakin cepat pencabutan berlaku.
    | Isi 0 untuk memaksa validasi daring setiap kali aplikasi dibuka.
    */
    'lease' => [
        'ttl_hours' => (int) env('LICENSE_LEASE_HOURS', 72),
        'private_key' => env('LICENSE_LEASE_PRIVATE_KEY', storage_path('keys/lease_private.pem')),
        'public_key' => env('LICENSE_LEASE_PUBLIC_KEY', storage_path('keys/lease_public.pem')),
    ],

    /*
    |--------------------------------------------------------------------------
    | APK resmi
    |--------------------------------------------------------------------------
    */
    'apk' => [
        'path' => env('APK_PATH', storage_path('app/apk/au-studio.apk')),
        'version' => env('APK_VERSION', '1.0.0'),
        'min_android' => env('APK_MIN_ANDROID', '8.0'),
        // URL halaman toko (untuk tombol kembali dari aplikasi).
        'site_url' => env('APP_URL', 'http://127.0.0.1:8000'),
    ],

    'rate_limit' => (int) env('LICENSE_RATE_LIMIT', 30),
];
