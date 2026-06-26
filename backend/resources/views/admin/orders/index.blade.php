@extends('admin.layout')

@section('title', 'Orders')

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>Orders</h1>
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
                    @forelse ($orders as $order)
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
