import './bootstrap';

const money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

const state = {
    products: [],
    cart: new Map(),
};

const grid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#product-search');
const categoryFilter = document.querySelector('#category-filter');
const productCount = document.querySelector('#product-count');
const cartItems = document.querySelector('#cart-items');
const cartCount = document.querySelector('#cart-count');
const checkoutForm = document.querySelector('#checkout-form');
const checkoutMessage = document.querySelector('#checkout-message');

function formatCents(cents) {
    return money.format(cents / 100);
}

function filteredProducts() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    return state.products.filter((product) => {
        const matchesCategory = !category || product.category === category;
        const text = `${product.name} ${product.description}`.toLowerCase();

        return matchesCategory && (!search || text.includes(search));
    });
}

function renderProducts() {
    const products = filteredProducts();
    productCount.textContent = `${products.length} products available`;

    grid.innerHTML = products.map((product) => `
        <article class="product-card">
            <img src="${product.image_url}" alt="${product.name}">
            <div class="product-body">
                <div>
                    <p class="category">${product.category}</p>
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                </div>
                <div class="product-actions">
                    <strong>${formatCents(product.price_cents)}</strong>
                    <button type="button" data-add="${product.id}" ${product.stock < 1 ? 'disabled' : ''}>
                        ${product.stock < 1 ? 'Sold out' : 'Add'}
                    </button>
                </div>
            </div>
        </article>
    `).join('');
}

function cartSummary() {
    let quantity = 0;
    let subtotal = 0;

    state.cart.forEach((item) => {
        quantity += item.quantity;
        subtotal += item.product.price_cents * item.quantity;
    });

    const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 600;
    const tax = Math.round(subtotal * 0.08);

    return {
        quantity,
        subtotal,
        shipping,
        tax,
        total: subtotal + shipping + tax,
    };
}

function renderCart() {
    const summary = cartSummary();
    cartCount.textContent = `${summary.quantity} ${summary.quantity === 1 ? 'item' : 'items'}`;

    if (state.cart.size === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is ready when you are.</p>';
    } else {
        cartItems.innerHTML = Array.from(state.cart.values()).map(({ product, quantity }) => `
            <div class="cart-line">
                <div>
                    <strong>${product.name}</strong>
                    <span>${formatCents(product.price_cents)} each</span>
                </div>
                <div class="quantity-control">
                    <button type="button" data-dec="${product.id}" aria-label="Decrease ${product.name}">-</button>
                    <span>${quantity}</span>
                    <button type="button" data-inc="${product.id}" aria-label="Increase ${product.name}">+</button>
                </div>
            </div>
        `).join('');
    }

    document.querySelector('#subtotal').textContent = formatCents(summary.subtotal);
    document.querySelector('#shipping').textContent = formatCents(summary.shipping);
    document.querySelector('#tax').textContent = formatCents(summary.tax);
    document.querySelector('#total').textContent = formatCents(summary.total);
}

function addToCart(productId) {
    const product = state.products.find((item) => item.id === productId);
    const current = state.cart.get(productId)?.quantity ?? 0;

    if (!product || current >= product.stock) {
        return;
    }

    state.cart.set(productId, { product, quantity: current + 1 });
    renderCart();
}

function updateQuantity(productId, direction) {
    const item = state.cart.get(productId);

    if (!item) {
        return;
    }

    const nextQuantity = item.quantity + direction;

    if (nextQuantity <= 0) {
        state.cart.delete(productId);
    } else if (nextQuantity <= item.product.stock) {
        state.cart.set(productId, { ...item, quantity: nextQuantity });
    }

    renderCart();
}

async function loadProducts() {
    const response = await axios.get('/api/products');
    state.products = response.data.data;

    const categories = [...new Set(state.products.map((product) => product.category))].sort();
    categoryFilter.innerHTML += categories.map((category) => (
        `<option value="${category}">${category}</option>`
    )).join('');

    renderProducts();
    renderCart();
}

async function submitOrder(event) {
    event.preventDefault();
    checkoutMessage.textContent = '';

    if (state.cart.size === 0) {
        checkoutMessage.textContent = 'Add at least one product before checkout.';
        return;
    }

    const formData = new FormData(checkoutForm);
    const payload = Object.fromEntries(formData.entries());
    payload.items = Array.from(state.cart.values()).map(({ product, quantity }) => ({
        product_id: product.id,
        quantity,
    }));

    try {
        const response = await axios.post('/api/orders', payload);
        state.cart.clear();
        checkoutForm.reset();
        renderCart();
        checkoutMessage.textContent = `Order ${response.data.data.order_number} placed successfully.`;
    } catch (error) {
        checkoutMessage.textContent = error.response?.data?.message ?? 'Could not place order. Please try again.';
    }
}

if (grid) {
    loadProducts().catch(() => {
        productCount.textContent = 'Could not load products.';
    });

    grid.addEventListener('click', (event) => {
        const id = event.target.dataset.add;
        if (id) {
            addToCart(Number(id));
        }
    });

    cartItems.addEventListener('click', (event) => {
        const incrementId = event.target.dataset.inc;
        const decrementId = event.target.dataset.dec;

        if (incrementId) {
            updateQuantity(Number(incrementId), 1);
        }

        if (decrementId) {
            updateQuantity(Number(decrementId), -1);
        }
    });

    searchInput.addEventListener('input', renderProducts);
    categoryFilter.addEventListener('change', renderProducts);
    checkoutForm.addEventListener('submit', submitOrder);
}
