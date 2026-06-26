<aside class="admin-sidebar">
    <div>
        <a class="admin-brand" href="{{ route('admin.dashboard') }}">Shop Admin</a>
        <p class="admin-subtitle">{{ auth()->user()->name }}</p>
    </div>

    <nav class="admin-nav">
        <a href="{{ route('admin.dashboard') }}">Dashboard</a>
        <a href="{{ route('admin.categories.index') }}">Categories</a>
        <a href="{{ route('admin.products.index') }}">Products</a>
        <a href="{{ route('admin.orders.index') }}">Orders</a>
        <a href="{{ route('admin.users.index') }}">Users</a>
    </nav>

    <form method="POST" action="{{ route('admin.logout') }}">
        @csrf
        <button type="submit" class="admin-logout">Logout</button>
    </form>
</aside>
