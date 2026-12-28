<?php

namespace App\Http\Controllers;

use App\Models\License;
use App\Models\LicenseDevice;
use App\Services\LicenseException;
use App\Services\LicenseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LicenseApiController extends Controller
{
    public function __construct(private LicenseService $licenses) {}

    /** POST /api/license/activate { key, device_id, device_name, platform, app_version } */
    public function activate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'key' => ['required', 'string', 'max:64'],
            'device_id' => ['required', 'string', 'max:128'],
            'device_name' => ['nullable', 'string', 'max:120'],
            'platform' => ['nullable', 'string', 'max:32'],
            'app_version' => ['nullable', 'string', 'max:32'],
        ]);
        try {
            $res = $this->licenses->activate($data['key'], $data['device_id'], $data['device_name'] ?? '', $data['platform'] ?? 'android', $data['app_version'] ?? null);
            return response()->json($this->payload($res));
        } catch (LicenseException $e) {
            return response()->json(['ok' => false, 'reason' => $e->reason, 'error' => $e->getMessage()], $e->httpStatus);
        }
    }

    /** POST /api/license/validate { key, device_id } */
    public function validateKey(Request $request): JsonResponse
    {
        $data = $request->validate([
            'key' => ['required', 'string', 'max:64'],
            'device_id' => ['required', 'string', 'max:128'],
        ]);
        try {
            $res = $this->licenses->validate($data['key'], $data['device_id']);
            return response()->json($this->payload($res));
        } catch (LicenseException $e) {
            return response()->json(['ok' => false, 'reason' => $e->reason, 'error' => $e->getMessage()], $e->httpStatus);
        }
    }

    /** GET /api/license/public-key — kunci publik untuk verifikasi tanda tangan lease. */
    public function publicKey(): JsonResponse
    {
        $pem = LicenseService::publicKeyPem();
        return response()->json(['algorithm' => 'RS256', 'public_key' => $pem, 'offline_hours' => (int) config('license.lease.ttl_hours')]);
    }

    private function payload(array $res): array
    {
        /** @var License $license */
        $license = $res['license'];
        /** @var LicenseDevice $device */
        $device = $res['device'];
        return [
            'ok' => true,
            'status' => $license->effectiveStatus(),
            'expires_at' => $license->expires_at?->toIso8601String(),
            'max_devices' => $license->max_devices,
            'active_devices' => $license->activeDevices(),
            'device' => ['name' => $device->device_name, 'activated_at' => $device->activated_at?->toIso8601String()],
            'lease' => $res['lease'],
        ];
    }
}
