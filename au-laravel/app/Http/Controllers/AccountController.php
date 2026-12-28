<?php

namespace App\Http\Controllers;

use App\Models\License;
use App\Models\LicenseDevice;
use App\Models\Order;
use App\Services\LicenseException;
use App\Services\LicenseService;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AccountController extends Controller
{
    public function __construct(private LicenseService $licenses, private PaymentService $payments) {}

    /** GET /account/state — sesi, lisensi, perangkat, pesanan milik pengguna. */
    public function state(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) return response()->json(['user' => null, 'configured' => $this->payments->isConfigured()]);
        $licenses = License::where('user_id', $user->id)->latest()->with('devices')->get();
        $orders = Order::where('user_id', $user->id)->latest()->get();
        return response()->json([
            'user' => ['name' => $user->name, 'email' => $user->email],
            'configured' => $this->payments->isConfigured(),
            'product' => config('license.product'),
            'apk' => ['version' => config('license.apk.version'), 'available' => is_file(config('license.apk.path')), 'size' => is_file(config('license.apk.path')) ? filesize(config('license.apk.path')) : 0],
            'licenses' => $licenses->map(fn (License $l) => $this->licensePayload($l)),
            'orders' => $orders->map(fn (Order $o) => [
                'id' => $o->id, 'code' => $o->code, 'status' => $o->status, 'amount' => $o->amount,
                'created_at' => $o->created_at?->toIso8601String(), 'paid_at' => $o->paid_at?->toIso8601String(),
                'license_id' => $o->license_id, 'payment_url' => $o->payment_url,
            ]),
        ]);
    }

    /** GET /account/license/{license}/key — tampilkan kunci utuh ke pemilik (sesi login). */
    public function revealKey(Request $request, License $license): JsonResponse
    {
        if ($license->user_id !== $request->user()?->id) return response()->json(['error' => 'Forbidden'], 403);
        return response()->json(['key' => $license->key_cipher]);
    }

    /** POST /account/license/{license}/devices/{device}/revoke */
    public function revokeDevice(Request $request, License $license, LicenseDevice $device): JsonResponse
    {
        if ($license->user_id !== $request->user()?->id || $device->license_id !== $license->id) return response()->json(['error' => 'Forbidden'], 403);
        $this->licenses->revokeDevice($license, $device);
        return response()->json(['ok' => true, 'license' => $this->licensePayload($license->refresh()->load('devices'))]);
    }

    /** POST /account/license/{license}/transfer { old_device_id, new_device_id, new_device_name } */
    public function transferDevice(Request $request, License $license): JsonResponse
    {
        if ($license->user_id !== $request->user()?->id) return response()->json(['error' => 'Forbidden'], 403);
        $data = $request->validate([
            'old_device_id' => ['required', 'integer'],
            'new_device_id' => ['required', 'string', 'max:128'],
            'new_device_name' => ['nullable', 'string', 'max:120'],
        ]);
        $old = $license->devices()->find($data['old_device_id']);
        if (! $old) return response()->json(['error' => 'Perangkat lama tidak ditemukan.'], 404);
        try {
            $res = $this->licenses->transferDevice($license, $old, $data['new_device_id'], $data['new_device_name'] ?? '', 'android');
            return response()->json(['ok' => true, 'license' => $this->licensePayload($res['license']->refresh()->load('devices'))]);
        } catch (LicenseException $e) {
            return response()->json(['ok' => false, 'reason' => $e->reason, 'error' => $e->getMessage()], $e->httpStatus);
        }
    }

    /** GET /account/license/{license}/validate-now — paksa cek status terkini. */
    public function validateLicense(Request $request, License $license): JsonResponse
    {
        if ($license->user_id !== $request->user()?->id) return response()->json(['error' => 'Forbidden'], 403);
        return response()->json(['ok' => true, 'license' => $this->licensePayload($license->refresh()->load('devices'))]);
    }

    /** GET /download/apk — unduh APK resmi (hanya tersedia jika file sudah diunggah admin). */
    public function downloadApk(Request $request)
    {
        $path = (string) config('license.apk.path');
        if (! is_file($path)) {
            return response('APK belum tersedia. Admin perlu mengunggah APK resmi (lihat docs/RELEASE.md).', 404)
                ->header('Content-Type', 'text/plain; charset=utf-8');
        }
        return response()->download($path, 'au-studio-' . config('license.apk.version') . '.apk', ['Content-Type' => 'application/vnd.android.package-archive']);
    }

    private function licensePayload(License $l): array
    {
        return [
            'id' => $l->id,
            'status' => $l->effectiveStatus(),
            'key_last4' => $l->key_last4,
            'max_devices' => $l->max_devices,
            'active_devices' => $l->activeDevices(),
            'issued_at' => $l->issued_at?->toIso8601String(),
            'expires_at' => $l->expires_at?->toIso8601String(),
            'devices' => $l->devices->map(fn (LicenseDevice $d) => [
                'id' => $d->id, 'name' => $d->device_name, 'platform' => $d->platform,
                'activated_at' => $d->activated_at?->toIso8601String(), 'last_seen_at' => $d->last_seen_at?->toIso8601String(),
                'revoked_at' => $d->revoked_at?->toIso8601String(),
            ]),
        ];
    }
}
