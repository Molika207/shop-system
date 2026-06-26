<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <title>Shop System</title>
        @vite(['backend/resources/css/app.css', 'backend/resources/js/app.js'])
    </head>
    <body>
        <main class="shop-shell">
            <section class="hero-band">
                <div class="hero-copy">
                    <p class="eyebrow">Shop System</p>
                    <h1>Checkout-ready storefront for everyday goods</h1>
                    <p>Browse products, build a cart, and place an order through the Laravel API.</p>
                </div>
                <div class="hero-media" aria-hidden="true">
                    <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80" alt="">
                </div>
            </section>

            <section class="toolbar" aria-label="Product filters">
                <label>
                    <span>Search</span>
                    <input id="product-search" type="search" placeholder="Find bags, mugs, lamps">
                </label>
                <label>
                    <span>Category</span>
                    <select id="category-filter">
                        <option value="">All categories</option>
                    </select>
                </label>
            </section>

            <section class="shop-layout">
                <div>
                    <div class="section-heading">
                        <h2>Products</h2>
                        <p id="product-count">Loading inventory...</p>
                    </div>
                    <div id="product-grid" class="product-grid" aria-live="polite"></div>
                </div>

                <aside class="cart-panel" aria-label="Shopping cart">
                    <div class="section-heading">
                        <h2>Cart</h2>
                        <p id="cart-count">0 items</p>
                    </div>
                    <div id="cart-items" class="cart-items"></div>
                    <dl class="totals">
                        <div><dt>Subtotal</dt><dd id="subtotal">$0.00</dd></div>
                        <div><dt>Shipping</dt><dd id="shipping">$0.00</dd></div>
                        <div><dt>Tax</dt><dd id="tax">$0.00</dd></div>
                        <div class="grand-total"><dt>Total</dt><dd id="total">$0.00</dd></div>
                    </dl>

                    <form id="checkout-form" class="checkout-form">
                        <label>
                            <span>Name</span>
                            <input name="customer_name" required autocomplete="name">
                        </label>
                        <label>
                            <span>Email</span>
                            <input name="customer_email" type="email" required autocomplete="email">
                        </label>
                        <label>
                            <span>Phone</span>
                            <input name="customer_phone" autocomplete="tel">
                        </label>
                        <label>
                            <span>Shipping address</span>
                            <textarea name="shipping_address" required rows="3" autocomplete="street-address"></textarea>
                        </label>
                        <button type="submit">Place order</button>
                    </form>
                    <p id="checkout-message" class="checkout-message" role="status"></p>
                </aside>
            </section>
        </main>
    </body>
</html>
