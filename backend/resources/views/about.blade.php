<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>About - Shop System</title>
        @vite(['backend/resources/css/app.css'])
    </head>
    <body>
        @include('partials.nav')
        <main class="about-page">
            <section class="about-hero">
                <p class="eyebrow">About</p>
                <h1>A full stack shop demo built with Laravel, MySQL, and Vite.</h1>
                <p>This project uses a real login flow, a dashboard home page, a separate catalog page for products, and API routes backed by your `shop_system` database.</p>
            </section>
            <section class="about-grid">
                <article>
                    <h2>Backend</h2>
                    <p>Laravel routes, controllers, models, migrations, seeders, and MySQL tables.</p>
                </article>
                <article>
                    <h2>Frontend</h2>
                    <p>Separate home, about, and catalog pages with a dedicated shopping experience.</p>
                </article>
                <article>
                    <h2>Login Flow</h2>
                    <p>Visitors land on login first. After login they can open Home, Catalog, and About, then logout.</p>
                </article>
            </section>
        </main>
    </body>
</html>
