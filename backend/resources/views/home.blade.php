<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Home - Shop System</title>
        @vite(['backend/resources/css/app.css'])
    </head>
    <body>
        @include('partials.nav')
        <main class="dashboard-page">
            <section class="dashboard-hero">
                <p class="eyebrow">Home</p>
                <h1>Welcome back, {{ auth()->user()->name }}</h1>
                <p>This is your dashboard. From here you can open the catalog, read about the project, or log out.</p>
                <div class="dashboard-actions">
                    <a class="primary-link" href="{{ route('catalog') }}">Open Catalog</a>
                    <a class="secondary-link" href="{{ route('about') }}">About</a>
                </div>
            </section>

            <section class="dashboard-grid">
                <article class="dashboard-card">
                    <h2>Catalog</h2>
                    <p>Browse the products, filter inventory, and place an order on a separate page.</p>
                </article>
                <article class="dashboard-card">
                    <h2>Account</h2>
                    <p>You are signed in as <strong>{{ auth()->user()->email }}</strong>.</p>
                </article>
                <article class="dashboard-card">
                    <h2>Project</h2>
                    <p>Full stack Laravel app connected to your <code>shop_system</code> database.</p>
                </article>
            </section>
        </main>
    </body>
</html>
