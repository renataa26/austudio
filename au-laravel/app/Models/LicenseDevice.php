<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LicenseDevice extends Model
{
    protected $fillable = [
        'license_id', 'device_hash', 'device_name', 'platform', 'app_version',
        'activated_at', 'last_seen_at', 'revoked_at',
    ];

    protected $hidden = ['device_hash'];

    protected $casts = ['activated_at' => 'datetime', 'last_seen_at' => 'datetime', 'revoked_at' => 'datetime'];

    public function license(): BelongsTo { return $this->belongsTo(License::class); }
}
