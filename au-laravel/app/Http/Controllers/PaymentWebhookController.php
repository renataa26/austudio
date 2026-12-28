<?php

namespace App\Http\Controllers;

use App\Services\PaymentException;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentWebhookController extends Controller
{
    public function __construct(private PaymentService $payments) {}

    /** Endpoint notifikasi Midtrans (HTTP POST, tanpa CSRF). */
    public function midtrans(Request $request): JsonResponse
    {
        try {
            $order = $this->payments->handleNotification($request->all());
            return response()->json(['ok' => true, 'order_status' => $order->status]);
        } catch (PaymentException $e) {
            Log::warning('Midtrans webhook rejected', ['reason' => $e->reason, 'msg' => $e->getMessage()]);
            return response()->json(['ok' => false, 'error' => $e->getMessage()], $e->httpStatus);
        }
    }
}
