<?php

namespace App\Services;

use App\Models\License;
use App\Models\LicenseDevice;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class LicenseService
{
    /** Normalisasi kunci: huruf besar, buang spasi/tanda hubung. */
    public static function normalizeKey(string $raw): string
    {
        return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $raw));
    }

    public static function hashKey(string $raw): string
    {
        $pepper = (string) config('license.key.pepper');
        if ($pepper === '') throw new RuntimeException('LICENSE_KEY_PEPPER / APP_KEY belum diset.');
        return hash_hmac('sha256', self::normalizeKey($raw), $pepper);
    }

    /** Kunci acak dari CSPRNG, format MOON-XXXX-XXXX-XXXX-XXXX. */
    public static function generateKey(): string
    {
        $alphabet = config('license.key.alphabet');
        $max = strlen($alphabet) - 1;
        $groups = [];
        for ($g = 0; $g < config('license.key.groups'); $g++) {
            $part = '';
            for ($i = 0; $i < config('license.key.group_len'); $i++) {
                $part .= $alphabet[random_int(0, $max)];
            }
            $groups[] = $part;
        }
        return config('license.key.prefix') . '-' . implode('-', $groups);
    }

    /** Terbitkan lisensi baru untuk pesanan yang sudah lunas. */
    public function issueForOrder(Order $order): License
    {
        if ($order->license_id) return $order->license;
        $raw = self::generateKey();
        $duration = config('license.product.duration_days');
        $license = License::create([
            'user_id' => $order->user_id,
            'order_id' => $order->id,
            'key_hash' => self::hashKey($raw),
            'key_last4' => substr(self::normalizeKey($raw), -4),
            'key_cipher' => $raw,
            'status' => 'active',
            'max_devices' => config('license.product.max_devices'),
            'issued_at' => now(),
            'expires_at' => $duration ? now()->addDays($duration) : null,
        ]);
        $order->forceFill(['license_id' => $license->id])->save();
        return $license;
    }

    /** Terbitkan lisensi manual (khusus admin / CLI). */
    public function issueManual(User $user, ?int $maxDevices = null, ?int $durationDays = null): License
    {
        $raw = self::generateKey();
        return License::create([
            'user_id' => $user->id,
            'key_hash' => self::hashKey($raw),
            'key_last4' => substr(self::normalizeKey($raw), -4),
            'key_cipher' => $raw,
            'status' => 'active',
            'max_devices' => $maxDevices ?? config('license.product.max_devices'),
            'issued_at' => now(),
            'expires_at' => $durationDays ? now()->addDays($durationDays) : null,
        ]);
    }

    public static function deviceHash(string $deviceId): string
    {
        return hash_hmac('sha256', 'device:' . trim($deviceId), (string) config('license.key.pepper'));
    }

    /**
     * Aktivasi perangkat dengan kunci lisensi. Mengembalikan [license, device, lease].
     * @return array{license: License, device: LicenseDevice, lease: array}
     */
    public function activate(string $rawKey, string $deviceId, string $deviceName, string $platform = 'android', ?string $appVersion = null): array
    {
        $hash = self::hashKey($rawKey);
        $license = License::where('key_hash', $hash)->first();
        if (! $license) throw new LicenseException('Kunci lisensi tidak ditemukan.', 'invalid_key', 404);
        if (! $license->isUsable()) throw new LicenseException($this->statusMessage($license), $license->effectiveStatus(), 403);

        $devHash = self::deviceHash($deviceId);
        return DB::transaction(function () use ($license, $devHash, $deviceId, $deviceName, $platform, $appVersion) {
            $license = License::whereKey($license->id)->lockForUpdate()->first();
            $device = $license->devices()->where('device_hash', $devHash)->first();

            if ($device && $device->revoked_at) {
                throw new LicenseException('Perangkat ini sudah dicabut dari lisensi. Minta pemilik memulihkan perangkat.', 'device_revoked', 403);
            }
            if (! $device) {
                if ($license->activeDevices() >= $license->max_devices) {
                    throw new LicenseException("Batas {$license->max_devices} perangkat aktif tercapai. Cabut perangkat lain dari halaman akun terlebih dahulu.", 'device_limit', 409);
                }
                $device = $license->devices()->create([
                    'device_hash' => $devHash,
                    'device_name' => mb_substr($deviceName ?: 'Perangkat Android', 0, 120),
                    'platform' => $platform,
                    'app_version' => $appVersion,
                    'activated_at' => now(),
                    'last_seen_at' => now(),
                ]);
            } else {
                $device->forceFill(['last_seen_at' => now(), 'device_name' => mb_substr($deviceName ?: $device->device_name, 0, 120), 'app_version' => $appVersion])->save();
            }
            return ['license' => $license, 'device' => $device, 'lease' => $this->makeLease($license, $device)];
        });
    }

    /** Validasi ulang: dipanggil aplikasi saat dibuka. Tidak menambah perangkat baru. */
    public function validate(string $rawKey, string $deviceId): array
    {
        $license = License::where('key_hash', self::hashKey($rawKey))->first();
        if (! $license) throw new LicenseException('Kunci lisensi tidak ditemukan.', 'invalid_key', 404);
        if (! $license->isUsable()) throw new LicenseException($this->statusMessage($license), $license->effectiveStatus(), 403);
        $device = $license->devices()->where('device_hash', self::deviceHash($deviceId))->first();
        if (! $device) throw new LicenseException('Perangkat belum diaktivasi untuk kunci ini.', 'device_not_activated', 403);
        if ($device->revoked_at) throw new LicenseException('Perangkat ini sudah dicabut.', 'device_revoked', 403);
        $device->forceFill(['last_seen_at' => now()])->save();
        return ['license' => $license, 'device' => $device, 'lease' => $this->makeLease($license, $device)];
    }

    private function statusMessage(License $license): string
    {
        return match ($license->effectiveStatus()) {
            'revoked' => 'Lisensi ini sudah dicabut.',
            'expired' => 'Lisensi ini sudah kedaluwarsa.',
            default => 'Lisensi tidak aktif.',
        };
    }

    /** Lease bertanda tangan: payload JSON (base64url).payload (base64url) — tandatangan RSA-SHA256. */
    public function makeLease(License $license, LicenseDevice $device): array
    {
        $ttl = (int) config('license.lease.ttl_hours');
        $payload = [
            'v' => 1,
            'status' => $license->effectiveStatus(),
            'license' => $license->key_last4,
            'device' => substr($device->device_hash, 0, 16),
            'device_name' => $device->device_name,
            'issued_at' => now()->toIso8601String(),
            'expires_at' => $license->expires_at?->toIso8601String(),
            'valid_until' => now()->addHours($ttl)->toIso8601String(),
            'offline_hours' => $ttl,
        ];
        $b64 = rtrim(strtr(base64_encode(json_encode($payload, JSON_UNESCAPED_SLASHES)), '+/', '-_'), '=');
        $key = $this->privateKey();
        $sig = '';
        if ($key && openssl_sign($b64, $sig, $key, OPENSSL_ALGO_SHA256)) {
            $payload['sig'] = rtrim(strtr(base64_encode($sig), '+/', '-_'), '=');
        }
        return $payload;
    }

    private function privateKey(): ?\OpenSSLAsymmetricKey
    {
        $path = (string) config('license.lease.private_key');
        if (! is_file($path)) return null;
        $pem = file_get_contents($path);
        $key = openssl_pkey_get_private($pem);
        return $key ?: null;
    }

    public static function publicKeyPem(): ?string
    {
        $path = (string) config('license.lease.public_key');
        return is_file($path) ? file_get_contents($path) : null;
    }

    public function revokeLicense(License $license, string $reason = 'manual'): void
    {
        $license->forceFill(['status' => 'revoked', 'revoked_at' => now(), 'revoke_reason' => $reason])->save();
        $license->devices()->whereNull('revoked_at')->update(['revoked_at' => now()]);
    }

    /** Cabut satu perangkat (pemilik bisa langsung mengaktivasi perangkat baru). */
    public function revokeDevice(License $license, LicenseDevice $device): void
    {
        $device->forceFill(['revoked_at' => now()])->save();
    }

    /**
     * Pindahkan aktivasi: cabut perangkat lama lalu daftarkan perangkat baru.
     * @return array{license: License, device: LicenseDevice, lease: array}
     */
    public function transferDevice(License $license, LicenseDevice $oldDevice, string $newDeviceId, string $newDeviceName, string $platform = 'android', ?string $appVersion = null): array
    {
        if (! $license->isUsable()) throw new LicenseException($this->statusMessage($license), $license->effectiveStatus(), 403);
        $devHash = self::deviceHash($newDeviceId);
        if ($devHash === $oldDevice->device_hash) throw new LicenseException('Perangkat baru sama dengan perangkat lama.', 'same_device', 422);
        if ($license->devices()->where('device_hash', $devHash)->whereNull('revoked_at')->exists()) {
            throw new LicenseException('Perangkat baru sudah aktif di lisensi ini.', 'already_active', 409);
        }
        return DB::transaction(function () use ($license, $oldDevice, $devHash, $newDeviceName, $platform, $appVersion) {
            $this->revokeDevice($license, $oldDevice);
            $device = $license->devices()->updateOrCreate(
                ['device_hash' => $devHash],
                ['device_name' => mb_substr($newDeviceName ?: 'Perangkat Android', 0, 120), 'platform' => $platform, 'app_version' => $appVersion, 'activated_at' => now(), 'last_seen_at' => now(), 'revoked_at' => null],
            );
            return ['license' => $license, 'device' => $device, 'lease' => $this->makeLease($license, $device)];
        });
    }
}
