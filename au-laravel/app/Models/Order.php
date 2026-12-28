<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'code', 'product_slug', 'amount', 'currency', 'status', 'provider',
        'provider_order_id', 'snap_token', 'payment_url', 'paid_at', 'expires_at', 'license_id',
    ];

    protected $casts = ['paid_at' => 'datetime', 'expires_at' => 'datetime'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function license(): BelongsTo { return $this->belongsTo(License::class); }
    public function events(): HasMany { return $this->hasMany(PaymentEvent::class); }

    public static function newCode(): string
    {
        return 'AUS-' . now()->format('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
    }
}
