<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentEvent extends Model
{
    protected $fillable = ['order_id', 'provider', 'event_key', 'status', 'gross_amount', 'transaction_id', 'payload'];
    protected $casts = ['payload' => 'array', 'gross_amount' => 'integer'];
}
