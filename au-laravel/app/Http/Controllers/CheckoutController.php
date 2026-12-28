<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\PaymentException;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(private PaymentService $payments) {}

    /** Buat pesanan + transaksi Snap. Hanya pengguna yang login. */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) return response()->json(['error' => 'Silakan masuk terlebih dahulu.'], 401);

        $product = config('license.product');
        $order = Order::create([
            'user_id' => $user->id,
            'code' => Order::newCode(),
            'product_slug' => $product['slug'],
            'amount' => $product['price'],
            'currency' => $product['currency'],
            'status' => 'pending',
        ]);
        try {
            $order = $this->payments->createSnapTransaction($order->load('user'));
        } catch (PaymentException $e) {
            $order->forceFill(['status' => 'failed'])->save();
            return response()->json(['error' => $e->getMessage(), 'reason' => $e->reason], $e->httpStatus);
        }
        return response()->json([
            'order' => $this->orderPayload($order),
            'snap_token' => $order->snap_token,
            'client_key' => config('payment.midtrans.client_key'),
            'snap_js' => $this->payments->snapJsUrl(),
            'is_production' => (bool) config('payment.midtrans.is_production'),
        ]);
    }

    /** Polling status pesanan dari halaman pembayaran (selalu cek ke provider bila masih pending). */
    public function show(Request $request, Order $order): JsonResponse
    {
        if ($order->user_id !== $request->user()?->id) return response()->json(['error' => 'Forbidden'], 403);
        if ($order->status === 'pending' && $this->payments->isConfigured()) {
            try { $order = $this->payments->syncFromProvider($order); } catch (\Throwable) { /* biarkan pending */ }
        }
        $order->refresh();
        return response()->json(['order' => $this->orderPayload($order)]);
    }

    private function orderPayload(Order $order): array
    {
        return [
            'id' => $order->id, 'code' => $order->code, 'status' => $order->status,
            'amount' => $order->amount, 'currency' => $order->currency,
            'payment_url' => $order->payment_url, 'paid_at' => $order->paid_at?->toIso8601String(),
            'license_id' => $order->license_id,
        ];
    }
}
