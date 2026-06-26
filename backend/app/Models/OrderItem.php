<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'product_id',
        'quantity',
        'price',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'price' => 'decimal:2',
    ];

    protected $appends = [
        'unit_price',
        'unit_price_cents',
        'line_total',
        'line_total_cents',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function getUnitPriceAttribute(): string
    {
        return number_format((float) $this->price, 2);
    }

    public function getLineTotalAttribute(): string
    {
        return number_format(((float) $this->price) * $this->quantity, 2);
    }

    public function getUnitPriceCentsAttribute(): int
    {
        return (int) round(((float) $this->price) * 100);
    }

    public function getLineTotalCentsAttribute(): int
    {
        return $this->unit_price_cents * $this->quantity;
    }
}
