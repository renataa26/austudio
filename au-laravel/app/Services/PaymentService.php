<?php

namespace App\Services;

use App\Models\Order;
use App\Models\PaymentEvent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaymentException extends \RuntimeException
{
    public function __construct(string $message, public readonly int $httpStatus = 422, public readonly string $reason = 'payment_error')
    {
        parent::__construct($message);
    }
}

/**
 * Integrasi Midtrans Snap. Tidak pernah menandai pesanan lunas tanpa
 * konfirmasi dari server Midtrans (notifikasi webhook terverifikasi +
 * pengecekan ulang status transaksi ke API Midtrans).
 */
class PaymentService
{
    private function cfg(): array { return config('payment.midtrans'); }

    public function isConfigured(): bool
    {
        return ! empty($this->cfg()['server_key']);
    }

    private function apiBase(): string
    {
        return $this->cfg()['is_production'] ? $this->cfg()['api_production_url'] : $this->cfg()['api_sandbox_url'];
    }

    private function snapBase(): string
    {
        return $this->cfg()['is_production'] ? $this->cfg()['snap_production_url'] : $this->cfg()['snap_sandbox_url'];
    }

    public function snapJsUrl(): string
    {
        return $this->cfg()['is_production'] ? $this->cfg()['snap_js_production'] : $this->cfg()['snap_js_sandbox'];
    }

    private function auth(): array
    {
        return ['Authorization' => 'Basic ' . base64_encode($this->cfg()['server_key'] . ':')];
    }

    /** Buat transaksi Snap; mengisi snap_token/payment_url pada pesanan. */
    public function createSnapTransaction(Order $order): Order
    {
        if (! $this->isConfigured()) {
            throw new PaymentException('MIDTRANS_SERVER_KEY belum diisi di .env. Pembayaran tidak dapat dibuat.', 503, 'not_configured');
        }
        $expiryHours = $this->cfg()['expiry_hours'];
        $payload = [
            'transaction_details' => ['order_id' => $order->code, 'gross_amount' => (int) $order->amount],
            'item_details' => [[
                'id' => $order->product_slug, 'price' => (int) $order->amount, 'quantity' => 1,
                'name' => mb_substr((string) config('license.product.name'), 0, 50),
            ]],
            'customer_details' => [
                'first_name' => $order->user?->name ?? 'Pelanggan',
                'email' => $order->user?->email,
            ],
            'expiry' => ['unit' => 'hours', 'duration' => $expiryHours],
            'callbacks' => ['finish' => rtrim(config('license.apk.site_url'), '/') . '/akun'],
        ];
        $res = Http::withHeaders($this->auth())->acceptJson()->timeout(20)
            ->post($this->snapBase() . '/transactions', $payload);
        if (! $res->successful() || empty($res->json('token'))) {
            Log::warning('Midtrans snap create failed', ['status' => $res->status(), 'body' => $res->body()]);
            throw new PaymentException('Gagal membuat transaksi pembayaran. Coba lagi nanti.', 502, 'provider_error');
        }
        $order->forceFill([
            'provider' => 'midtrans',
            'provider_order_id' => $order->code,
            'snap_token' => $res->json('token'),
            'payment_url' => $res->json('redirect_url'),
            'expires_at' => now()->addHours($expiryHours),
        ])->save();
        return $order;
    }

    /**
     * Tangani notifikasi webhook Midtrans. Mengembalikan status akhir pesanan.
     * Signature: SHA512(order_id + status_code + gross_amount + server_key)
     */
    public function handleNotification(array $payload): Order
    {
        $serverKey = (string) $this->cfg()['server_key'];
        if ($serverKey === '') throw new PaymentException('Penyedia pembayaran belum dikonfigurasi.', 503, 'not_configured');
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $gross = (string) ($payload['gross_amount'] ?? '');
        $sig = (string) ($payload['signature_key'] ?? '');
        $expected = hash('sha512', $orderId . $statusCode . $gross . $serverKey);
        if (! hash_equals($expected, $sig)) {
            Log::warning('Midtrans notification signature mismatch', ['order_id' => $orderId]);
            throw new PaymentException('Signature tidak valid.', 403, 'bad_signature');
        }
        $order = Order::where('code', $orderId)->first();
        if (! $order) throw new PaymentException('Pesanan tidak ditemukan.', 404, 'order_not_found');

        // Jangan percaya isi notifikasi mentah — tanyakan status final ke API.
        return $this->syncFromProvider($order, $payload);
    }

    /** Ambil status transaksi langsung dari Midtrans lalu perbarui pesanan. */
    public function syncFromProvider(Order $order, ?array $hint = null): Order
    {
        $res = Http::withHeaders($this->auth())->acceptJson()->timeout(20)
            ->get($this->apiBase() . '/' . $order->code . '/status');
        $data = $res->successful() ? $res->json() : null;
        if (! is_array($data) || empty($data['transaction_status'])) {
            // Status tidak bisa dikonfirmasi: jangan ubah status pesanan.
            Log::info('Midtrans status unavailable', ['order' => $order->code, 'http' => $res->status()]);
            return $order;
        }
        if ((int) ($data['gross_amount'] ?? -1) !== (int) $order->amount) {
            Log::warning('Midtrans amount mismatch', ['order' => $order->code, 'got' => $data['gross_amount'] ?? null]);
            return $order;
        }
        return $this->applyStatus($order, (string) $data['transaction_status'], (string) ($data['transaction_id'] ?? ''), $data);
    }

    public function applyStatus(Order $order, string $txStatus, string $transactionId, array $raw): Order
    {
        return DB::transaction(function () use ($order, $txStatus, $transactionId, $raw) {
            $order = Order::whereKey($order->id)->lockForUpdate()->first();
            $eventKey = $order->code . ':' . $txStatus . ':' . $transactionId;
            PaymentEvent::firstOrCreate(
                ['event_key' => $eventKey],
                ['order_id' => $order->id, 'provider' => 'midtrans', 'status' => $txStatus, 'gross_amount' => $order->amount, 'transaction_id' => $transactionId, 'payload' => $raw],
            );
            $map = ['capture' => 'paid', 'settlement' => 'paid', 'pending' => 'pending', 'expire' => 'expired', 'deny' => 'failed', 'cancel' => 'failed', 'refund' => 'refunded', 'partial_refund' => 'refunded'];
            $next = $map[$txStatus] ?? $order->status;
            // Jangan pernah turunkan pesanan yang sudah lunas kecuali refund.
            if ($order->status === 'paid' && $next !== 'refunded') return $order;
            if ($order->status === 'refunded') return $order;
            if ($next === 'paid' && $order->status !== 'paid') {
                $order->forceFill(['status' => 'paid', 'paid_at' => now(), 'provider' => 'midtrans', 'provider_order_id' => $order->code])->save();
                app(LicenseService::class)->issueForOrder($order);
                $order->refresh();
                return $order;
            }
            if ($next !== $order->status) $order->forceFill(['status' => $next])->save();
            return $order;
        });
    }
}
