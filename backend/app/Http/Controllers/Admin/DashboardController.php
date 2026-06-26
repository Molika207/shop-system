<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

class DashboardController extends Controller
{
    public function index()
    {
        return view('admin.dashboard', [
            'stats' => [
                'categories' => Category::count(),
                'products' => Product::count(),
                'orders' => Order::count(),
                'users' => User::count(),
                'revenue' => number_format((float) Order::sum('total_price'), 2),
            ],
            'recentOrders' => Order::with('user')->latest()->take(5)->get(),
        ]);
    }
}
