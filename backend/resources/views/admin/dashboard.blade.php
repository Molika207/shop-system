@extends('admin.layout')

@section('title', 'Dashboard')

@section('content')
    <section class="admin-hero">
        <div>
            <p class="eyebrow">Dashboard</p>
            <h1>Store overview</h1>
            <p>Quick statistics for the live shop system.</p>
        </div>
    </section>

    <section class="admin-stats">
        <article class="stat-card"><span>Categories</span><strong>{{ $stats['categories'] }}</strong></article>
        <article class="stat-card"><span>Products</span><strong>{{ $stats['products'] }}</strong></article>
        <article class="stat-card"><span>Orders</span><strong>{{ $stats['orders'] }}</strong></article>
        <article class="stat-card"><span>Users</span><strong>{{ $stats['users'] }}</strong></article>
        <article class="stat-card stat-card-wide"><span>Revenue</span><strong>${{ $stats['revenue'] }}</strong></article>
    </section>

    <section class="admin-panel">
        <div class="panel-head">
            <h2>Recent Orders</h2>
            <a href="{{ route('admin.orders.index') }}">View all</a>
        </div>

        <div class="table-wrap">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order</th>
                        <th>User</th>
                        <th>Status</th>
                        <th>Total</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($recentOrders as $order)
                        <tr>
                            <td><a href="{{ route('admin.orders.show', $order) }}">{{ $order->order_number }}</a></td>
                            <td>{{ $order->user?->name ?? 'Guest' }}</td>
                            <td><span class="pill">{{ $order->status }}</span></td>
                            <td>${{ $order->total }}</td>
                            <td>{{ $order->created_at?->format('M d, Y') }}</td>
                        </tr>
                    @empty
                        <tr><td colspan="5">No orders yet.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>
@endsection
