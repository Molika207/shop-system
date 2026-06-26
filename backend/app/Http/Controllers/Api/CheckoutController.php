<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Cart;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $cartItems = Cart::query()
            ->with('product')
            ->where('user_id', $user->id)
            ->get();

        if ($cartItems->isEmpty()) {
            throw ValidationException::withMessages([
                'cart' => 'Your cart is empty.',
            ]);
        }

        $order = DB::transaction(function () use ($user, $cartItems): Order {
            $subtotal = 0;

            $order = Order::query()->create([
                'user_id' => $user->id,
                'status' => 'pending',
                'total_price' => 0,
            ]);

            foreach ($cartItems as $item) {
                $product = $item->product;
                if (! $product) {
                    continue;
                }

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "{$product->name} only has {$product->stock} in stock.",
                    ]);
                }

                $lineTotal = (float) $product->price * $item->quantity;
                $subtotal += $lineTotal;

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'price' => $product->price,
                ]);

                $product->decrement('stock', $item->quantity);
            }

            $shipping = $subtotal >= 100 ? 0 : 6;
            $tax = round($subtotal * 0.08, 2);
            $total = $subtotal + $shipping + $tax;

            $order->update([
                'total_price' => number_format($total, 2, '.', ''),
            ]);

            Cart::query()->where('user_id', $user->id)->delete();

            return $order->load(['items.product.categoryModel', 'user']);
        });

        return response()->json([
            'data' => $order,
        ], 201);
    }
}
