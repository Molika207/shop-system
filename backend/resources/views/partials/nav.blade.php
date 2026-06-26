<header class="site-header">
    <a class="brand" href="{{ route('home') }}">Shop System</a>
    <nav>
        <a href="{{ route('home') }}">Home</a>
        <a href="{{ route('catalog') }}">Catalog</a>
        <a href="{{ route('about') }}">About</a>
        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button type="submit">Logout</button>
        </form>
    </nav>
</header>
