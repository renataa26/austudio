<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class License extends Model
{
    protected $fillable = [
        'user_id', 'order_id', 'key_hash', 'key_last4', 'key_cipher', 'status', 'max_devices',
        'issued_at', 'expires_at', 'revoked_at', 'revoke_reason',
    ];

    protected $hidden = ['key_hash', 'key_cipher'];

    protected $casts = [
        'issued_at' => 'datetime',
        'expires_at' => 'datetime',
        'revoked_at' => 'datetime',
        'max_devices' => 'integer',
        'key_cipher' => 'encrypted',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
    public function devices(): HasMany { return $this->hasMany(LicenseDevice::class); }

    /** Status efektif termasuk kedaluwarsa berbasis waktu. */
    public function effectiveStatus(): string
    {
        if ($this->status === 'active' && $this->expires_at && $this->expires_at->isPast()) return 'expired';
        return $this->status;
    }

    public function isUsable(): bool
    {
        return $this->effectiveStatus() === 'active';
    }

    public function activeDevices(): int
    {
        return $this->devices()->whereNull('revoked_at')->count();
    }
}
