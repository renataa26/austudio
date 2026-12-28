<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('code', 32)->unique();            // nomor pesanan yang ditampilkan
            $table->string('product_slug', 64);
            $table->unsignedBigInteger('amount');             // dalam satuan terkecil (IDR = rupiah)
            $table->string('currency', 8)->default('IDR');
            $table->string('status', 16)->default('pending'); // pending|paid|expired|failed|refunded
            $table->string('provider', 32)->nullable();
            $table->string('provider_order_id', 128)->nullable()->index();
            $table->string('snap_token', 255)->nullable();
            $table->string('payment_url', 512)->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->foreignId('license_id')->nullable();
            $table->timestamps();
        });

        Schema::create('payment_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('provider', 32);
            $table->string('event_key', 191)->unique();       // provider order id + status -> idempoten
            $table->string('status', 32);
            $table->unsignedBigInteger('gross_amount')->nullable();
            $table->string('transaction_id', 191)->nullable();
            $table->json('payload')->nullable();
            $table->timestamps();
        });

        Schema::create('licenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('key_hash', 64)->unique();         // HMAC-SHA256(kunci, pepper)
            $table->string('key_last4', 4);
            $table->text('key_cipher')->nullable();           // kunci utuh (enkripsi APP_KEY) agar pemilik bisa melihat lagi
            $table->string('status', 16)->default('active');  // active|revoked|expired
            $table->unsignedSmallInteger('max_devices')->default(2);
            $table->timestamp('issued_at')->nullable();
            $table->timestamp('expires_at')->nullable();      // null = seumur hidup
            $table->timestamp('revoked_at')->nullable();
            $table->string('revoke_reason', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('license_devices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('license_id')->constrained()->cascadeOnDelete();
            $table->string('device_hash', 64);                // HMAC(device_id, pepper)
            $table->string('device_name', 120)->nullable();
            $table->string('platform', 32)->default('android');
            $table->string('app_version', 32)->nullable();
            $table->timestamp('activated_at')->nullable();
            $table->timestamp('last_seen_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
            $table->unique(['license_id', 'device_hash']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('license_devices');
        Schema::dropIfExists('licenses');
        Schema::dropIfExists('payment_events');
        Schema::dropIfExists('orders');
    }
};
