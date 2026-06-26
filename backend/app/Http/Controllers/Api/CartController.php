<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => Cart::query()
                ->with('product.categoryModel')
                ->where('user_id', $request->user()->id)
                ->latest()
                ->get(),
        ]);
    }

    public function store(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'quantity' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        $cart = Cart::query()->firstOrNew([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        $cart->quantity = ($cart->exists ? $cart->quantity : 0) + ($data['quantity'] ?? 1);
        $cart->save();

        return response()->json(['message' => 'Added to cart.']);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        Cart::query()->updateOrCreate([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ], [
            'quantity' => $data['quantity'],
        ]);

        return response()->json(['message' => 'Cart updated.']);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        Cart::query()
            ->where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->delete();

        return response()->json(['message' => 'Removed from cart.']);
    }

    public function clear(Request $request): JsonResponse
    {
        Cart::query()->where('user_id', $request->user()->id)->delete();

        return response()->json(['message' => 'Cart cleared.']);
    }
}
