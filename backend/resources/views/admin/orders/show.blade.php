@extends('admin.layout')

@section('title', 'Order ' . $order->order_number)

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>{{ $order->order_number }}</h1>
            <a href="{{ route('admin.orders.index') }}">Back</a>
        </div>

        <div class="admin-meta">
            <div><span>User</span><strong>{{ $order->user?->name ?? 'Guest' }}</strong></div>
            <div><span>Status</span><strong>{{ $order->status }}</strong></div>
            <div><span>Total</span><strong>${{ $order->total }}</strong></div>
            <div><span>Date</span><strong>{{ $order->created_at?->format('M d, Y H:i') }}</strong></div>
        </div>

        <div class="table-wrap">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Line Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($order->items as $item)
                        <tr>
                            <td>{{ $item->product?->name ?? 'Deleted product' }}</td>
                            <td>{{ $item->quantity }}</td>
                            <td>${{ $item->unit_price }}</td>
                            <td>${{ $item->line_total }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </section>
@endsection
