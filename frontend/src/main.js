import './styles.css';
import axios from 'axios';
import { computed, reactive, ref } from 'vue';
import { createApp } from 'vue';
import { createRouter, createWebHistory, RouterLink, RouterView, useRoute, useRouter } from 'vue-router';

const api = axios.create({ baseURL: '/api' });
const tokenKey = 'shop_system_token';

const auth = reactive({
    ready: false,
    token: localStorage.getItem(tokenKey),
    user: null,
    get loggedIn() {
        return Boolean(this.token);
    },
});

api.interceptors.request.use((config) => {
    if (auth.token) {
        config.headers.Authorization = `Bearer ${auth.token}`;
    }

    return config;
});

function money(value) {
    return `$${Number(value || 0).toFixed(2)}`;
}

function apiError(error, fallback = 'Something went wrong.') {
    const errors = error.response?.data?.errors;
    return error.response?.data?.message || (errors ? Object.values(errors).flat()[0] : null) || fallback;
}

async function hydrate() {
    if (!auth.token) {
        auth.ready = true;
        return;
    }

    try {
        const { data } = await api.get('/me');
        auth.user = data.data;
    } catch {
        auth.token = null;
        auth.user = null;
        localStorage.removeItem(tokenKey);
    } finally {
        auth.ready = true;
    }
}

function setSession(payload) {
    auth.token = payload.token;
    auth.user = payload.user;
    localStorage.setItem(tokenKey, payload.token);
}

async function logout() {
    try {
        await api.post('/logout');
    } finally {
        auth.token = null;
        auth.user = null;
        localStorage.removeItem(tokenKey);
    }
}

const ProductCard = {
    props: {
        product: { type: Object, required: true },
    },
    emits: ['cart', 'wish'],
    template: `
        <article class="product-card">
            <div class="product-image-wrap">
                <img :src="product.image_url || product.image" :alt="product.name">
            </div>
            <div class="product-body">
                <p class="eyebrow">{{ product.category }}</p>
                <h3>{{ product.name }}</h3>
                <p>{{ product.description }}</p>
                <div class="product-actions">
                    <strong>{{ money(product.price) }}</strong>
                    <div class="inline-actions">
                        <RouterLink class="ghost-button" :to="{ name: 'product', params: { id: product.id }}">View</RouterLink>
                        <button class="solid-button" type="button" @click="$emit('cart', product)">Cart</button>
                        <button class="ghost-button" type="button" @click="$emit('wish', product)">Wish</button>
                    </div>
                </div>
            </div>
        </article>
    `,
    setup() {
        return { money };
    },
};

const HomePage = {
    components: { ProductCard, RouterLink },
    setup() {
        const products = ref([]);
        const categories = ref([]);
        const message = ref('');
        const reasons = [
            {
                icon: 'bean',
                title: 'High-quality ingredients',
                copy: 'Coffee beans are roasted in small batches for a warm, rounded cup every time.',
            },
            {
                icon: 'barista',
                title: 'Professional baristas',
                copy: 'Every drink is prepared with steady hands, clean technique, and a little theatre.',
            },
            {
                icon: 'heart',
                title: 'Friendly atmosphere',
                copy: 'A calm place for first dates, morning focus, and long conversations over coffee.',
            },
        ];
        const blends = [
            { origin: 'Guatemala', profile: 'Light roast, citrus notes' },
            { origin: 'Brazil', profile: 'Dark roast, nutty notes' },
            { origin: 'Ethiopia', profile: 'Floral aroma, honey finish' },
        ];

        async function load() {
            const [categoryResponse, productResponse] = await Promise.all([
                api.get('/categories'),
                api.get('/products'),
            ]);
            categories.value = categoryResponse.data.data;
            products.value = productResponse.data.data.slice(0, 6);
        }

        async function addToCart(product) {
            if (!auth.loggedIn) {
                message.value = 'Log in to add items to your cart.';
                return;
            }
            await api.post(`/cart/${product.id}`, { quantity: 1 });
            message.value = `${product.name} added to cart.`;
        }

        async function addToWishlist(product) {
            if (!auth.loggedIn) {
                message.value = 'Log in to save wishlist items.';
                return;
            }
            await api.post(`/wishlist/${product.id}`);
            message.value = `${product.name} saved.`;
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load storefront data.');
        });

        return { auth, products, categories, message, reasons, blends, addToCart, addToWishlist };
    },
    template: `
        <section class="coffee-hero">
            <div class="hero-copy">
                <p class="eyebrow">Ararat Coffee</p>
                <h1>Charged with energy. Inspired by Ararat</h1>
                <p class="lead">Mountain calm, fresh espresso, and comfort in every cup.</p>
                <div class="inline-actions">
                    <RouterLink class="solid-button" to="/products">Order now</RouterLink>
                    <RouterLink v-if="!auth.loggedIn" class="ghost-button hero-login" to="/login">Login</RouterLink>
                </div>
            </div>
            <div class="hero-cup" aria-hidden="true"></div>
        </section>

        <p v-if="message" class="notice">{{ message }}</p>

        <section class="why-section">
            <h2>Why choose us?</h2>
            <div class="reason-grid">
                <article v-for="reason in reasons" :key="reason.title" class="reason-card">
                    <span class="reason-icon" :class="reason.icon" aria-hidden="true"></span>
                    <div>
                        <h3>{{ reason.title }}</h3>
                        <p>{{ reason.copy }}</p>
                    </div>
                </article>
            </div>
        </section>

        <section class="menu-section">
            <div class="section-head">
                <h2>Our mission</h2>
                <div class="menu-tabs">
                    <RouterLink to="/products">Classics</RouterLink>
                    <RouterLink to="/products">Seasonal</RouterLink>
                    <RouterLink to="/products">Specialty</RouterLink>
                </div>
            </div>
            <div class="coffee-grid">
                <ProductCard
                    v-for="product in products"
                    :key="product.id"
                    :product="product"
                    @cart="addToCart"
                    @wish="addToWishlist"
                />
            </div>
        </section>

        <section class="blend-section">
            <h2>Our coffee blends</h2>
            <div class="blend-list">
                <article v-for="blend in blends" :key="blend.origin">
                    <h3>{{ blend.origin }}</h3>
                    <p>{{ blend.profile }}</p>
                </article>
            </div>
        </section>

        <section class="section-block category-strip" v-if="categories.length">
            <div class="section-head">
                <h2>Categories</h2>
                <RouterLink to="/products">See all</RouterLink>
            </div>
            <div class="chip-row">
                <span v-for="category in categories" :key="category.id" class="chip">{{ category.name }}</span>
            </div>
        </section>
    `,
};

const ProductsPage = {
    components: { ProductCard, RouterLink },
    setup() {
        const route = useRoute();
        const router = useRouter();
        const products = ref([]);
        const categories = ref([]);
        const search = ref(route.query.search || '');
        const categoryId = ref(route.query.category_id || '');
        const loading = ref(false);
        const message = ref('');

        async function load() {
            loading.value = true;
            try {
                const [categoryResponse, productResponse] = await Promise.all([
                    api.get('/categories'),
                    api.get('/products', {
                        params: {
                            search: search.value || undefined,
                            category_id: categoryId.value || undefined,
                        },
                    }),
                ]);
                categories.value = categoryResponse.data.data;
                products.value = productResponse.data.data;
            } finally {
                loading.value = false;
            }
        }

        async function filter() {
            await router.replace({
                query: {
                    search: search.value || undefined,
                    category_id: categoryId.value || undefined,
                },
            });
            await load();
        }

        async function addToCart(product) {
            if (!auth.loggedIn) {
                message.value = 'Log in to add items to your cart.';
                return;
            }
            await api.post(`/cart/${product.id}`, { quantity: 1 });
            message.value = `${product.name} added to cart.`;
        }

        async function addToWishlist(product) {
            if (!auth.loggedIn) {
                message.value = 'Log in to save wishlist items.';
                return;
            }
            await api.post(`/wishlist/${product.id}`);
            message.value = `${product.name} saved.`;
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load products.');
        });

        return { products, categories, search, categoryId, loading, message, filter, addToCart, addToWishlist };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Products</p>
                <h1>Catalog</h1>
            </div>
            <RouterLink class="ghost-button" to="/">Back home</RouterLink>
        </section>

        <section class="filter-bar">
            <input v-model="search" type="search" placeholder="Search products" @input="filter">
            <select v-model="categoryId" @change="filter">
                <option value="">All categories</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
        </section>

        <p v-if="message" class="notice">{{ message }}</p>
        <p v-if="loading" class="muted">Loading products...</p>

        <div class="grid">
            <ProductCard
                v-for="product in products"
                :key="product.id"
                :product="product"
                @cart="addToCart"
                @wish="addToWishlist"
            />
        </div>
    `,
};

const ProductPage = {
    components: { RouterLink },
    props: {
        id: { type: String, required: true },
    },
    setup(props) {
        const product = ref(null);
        const message = ref('');

        async function load() {
            const { data } = await api.get(`/products/${props.id}`);
            product.value = data.data;
        }

        async function addToCart() {
            if (!auth.loggedIn) {
                message.value = 'Log in to add this item to your cart.';
                return;
            }
            await api.post(`/cart/${product.value.id}`, { quantity: 1 });
            message.value = 'Added to cart.';
        }

        async function addToWishlist() {
            if (!auth.loggedIn) {
                message.value = 'Log in to save this item.';
                return;
            }
            await api.post(`/wishlist/${product.value.id}`);
            message.value = 'Saved to wishlist.';
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load product.');
        });

        return { product, message, money, addToCart, addToWishlist };
    },
    template: `
        <div v-if="product" class="product-detail">
            <img class="detail-image" :src="product.image_url || product.image" :alt="product.name">
            <section class="detail-copy">
                <p class="eyebrow">{{ product.category }}</p>
                <h1>{{ product.name }}</h1>
                <p class="lead">{{ product.description }}</p>
                <strong class="price">{{ money(product.price) }}</strong>
                <div class="inline-actions">
                    <button class="solid-button" type="button" @click="addToCart">Add to cart</button>
                    <button class="ghost-button" type="button" @click="addToWishlist">Wishlist</button>
                    <RouterLink class="ghost-button" to="/products">Back</RouterLink>
                </div>
                <p v-if="message" class="notice">{{ message }}</p>
            </section>
        </div>
    `,
};

const AuthPage = {
    components: { RouterLink },
    props: {
        mode: { type: String, default: 'login' },
    },
    setup(props) {
        const router = useRouter();
        const route = useRoute();
        const form = reactive({ name: '', email: '', password: '', password_confirmation: '' });
        const loading = ref(false);
        const message = ref('');
        const isLogin = computed(() => props.mode === 'login');

        async function submit() {
            loading.value = true;
            message.value = '';
            try {
                const endpoint = isLogin.value ? '/login' : '/register';
                const payload = isLogin.value
                    ? { email: form.email, password: form.password }
                    : form;
                const { data } = await api.post(endpoint, payload);
                setSession(data.data);
                await router.push(route.query.redirect || '/');
            } catch (error) {
                message.value = apiError(error, 'Could not complete authentication.');
            } finally {
                loading.value = false;
            }
        }

        return { form, loading, message, isLogin, submit };
    },
    template: `
        <section class="auth-shell">
            <div class="auth-panel">
                <p class="eyebrow">{{ isLogin ? 'Login' : 'Register' }}</p>
                <h1>{{ isLogin ? 'Welcome back' : 'Create your account' }}</h1>
                <p class="muted">Customer sessions use API tokens.</p>
                <p v-if="message" class="alert">{{ message }}</p>
                <form class="stack" @submit.prevent="submit">
                    <label v-if="!isLogin">
                        <span>Name</span>
                        <input v-model="form.name" required>
                    </label>
                    <label>
                        <span>Email</span>
                        <input v-model="form.email" type="email" required>
                    </label>
                    <label>
                        <span>Password</span>
                        <input v-model="form.password" type="password" required>
                    </label>
                    <label v-if="!isLogin">
                        <span>Confirm password</span>
                        <input v-model="form.password_confirmation" type="password" required>
                    </label>
                    <button class="solid-button" type="submit" :disabled="loading">{{ loading ? 'Working...' : (isLogin ? 'Login' : 'Register') }}</button>
                </form>
                <p class="muted">
                    <RouterLink :to="isLogin ? '/register' : '/login'">{{ isLogin ? 'Need an account?' : 'Already have one?' }}</RouterLink>
                </p>
            </div>
        </section>
    `,
};

const CartPage = {
    components: { RouterLink },
    setup() {
        const items = ref([]);
        const message = ref('');
        const subtotal = computed(() => items.value.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0));
        const shipping = computed(() => subtotal.value === 0 || subtotal.value >= 100 ? 0 : 6);
        const tax = computed(() => subtotal.value * 0.08);
        const total = computed(() => subtotal.value + shipping.value + tax.value);

        async function load() {
            const { data } = await api.get('/cart');
            items.value = data.data;
        }

        async function update(item, quantity) {
            await api.put(`/cart/${item.product_id}`, { quantity: Math.max(1, quantity) });
            await load();
        }

        async function remove(item) {
            await api.delete(`/cart/${item.product_id}`);
            await load();
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load cart.');
        });

        return { items, message, subtotal, shipping, tax, total, money, update, remove };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Cart</p>
                <h1>Your cart</h1>
            </div>
            <RouterLink class="ghost-button" to="/checkout">Checkout</RouterLink>
        </section>
        <p v-if="message" class="notice">{{ message }}</p>
        <article v-for="item in items" :key="item.id" class="list-row">
            <div>
                <strong>{{ item.product.name }}</strong>
                <p class="muted">{{ money(item.product.price) }} each</p>
            </div>
            <div class="inline-actions">
                <button class="ghost-button" type="button" @click="update(item, item.quantity - 1)">-</button>
                <span>{{ item.quantity }}</span>
                <button class="ghost-button" type="button" @click="update(item, item.quantity + 1)">+</button>
                <button class="solid-button" type="button" @click="remove(item)">Remove</button>
            </div>
        </article>
        <section class="summary-card">
            <p>Subtotal: {{ money(subtotal) }}</p>
            <p>Shipping: {{ money(shipping) }}</p>
            <p>Tax: {{ money(tax) }}</p>
            <h2>Total: {{ money(total) }}</h2>
        </section>
    `,
};

const CheckoutPage = {
    components: { RouterLink },
    setup() {
        const message = ref('');
        const loading = ref(false);

        async function checkout() {
            loading.value = true;
            message.value = '';
            try {
                const { data } = await api.post('/checkout');
                message.value = `Order ${data.data.order_number} created successfully.`;
            } catch (error) {
                message.value = apiError(error, 'Checkout failed.');
            } finally {
                loading.value = false;
            }
        }

        return { message, loading, checkout };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Checkout</p>
                <h1>Place order</h1>
            </div>
            <RouterLink class="ghost-button" to="/cart">Back to cart</RouterLink>
        </section>
        <section class="summary-card">
            <p class="lead">Checkout uses the items currently stored in your account cart.</p>
            <button class="solid-button" type="button" :disabled="loading" @click="checkout">{{ loading ? 'Processing...' : 'Checkout now' }}</button>
            <p v-if="message" class="notice">{{ message }}</p>
        </section>
    `,
};

const WishlistPage = {
    setup() {
        const items = ref([]);
        const message = ref('');

        async function load() {
            const { data } = await api.get('/wishlist');
            items.value = data.data;
        }

        async function addToCart(item) {
            await api.post(`/cart/${item.product_id}`, { quantity: 1 });
            message.value = 'Added to cart.';
        }

        async function remove(item) {
            await api.delete(`/wishlist/${item.product_id}`);
            await load();
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load wishlist.');
        });

        return { items, message, money, addToCart, remove };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Wishlist</p>
                <h1>Saved items</h1>
            </div>
        </section>
        <p v-if="message" class="notice">{{ message }}</p>
        <article v-for="item in items" :key="item.id" class="list-row">
            <div>
                <strong>{{ item.product.name }}</strong>
                <p class="muted">{{ money(item.product.price) }}</p>
            </div>
            <div class="inline-actions">
                <button class="solid-button" type="button" @click="addToCart(item)">Add to cart</button>
                <button class="ghost-button" type="button" @click="remove(item)">Remove</button>
            </div>
        </article>
    `,
};

const OrdersPage = {
    setup() {
        const orders = ref([]);
        const message = ref('');

        async function load() {
            const { data } = await api.get('/orders');
            orders.value = data.data;
        }

        load().catch((error) => {
            message.value = apiError(error, 'Could not load orders.');
        });

        return { orders, message, money };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Orders</p>
                <h1>Order history</h1>
            </div>
        </section>
        <p v-if="message" class="notice">{{ message }}</p>
        <article v-for="order in orders" :key="order.id" class="list-row">
            <div>
                <strong>{{ order.order_number }}</strong>
                <p class="muted">{{ order.status }} - {{ money(order.total) }}</p>
            </div>
        </article>
    `,
};

const ProfilePage = {
    setup() {
        const form = reactive({ name: auth.user?.name || '', email: auth.user?.email || '' });
        const password = reactive({ current_password: '', password: '', password_confirmation: '' });
        const message = ref('');

        async function saveProfile() {
            const { data } = await api.put('/me', form);
            auth.user = data.data;
            message.value = 'Profile updated.';
        }

        async function savePassword() {
            await api.put('/password', password);
            password.current_password = '';
            password.password = '';
            password.password_confirmation = '';
            message.value = 'Password updated.';
        }

        return { form, password, message, saveProfile, savePassword };
    },
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">Profile</p>
                <h1>Account settings</h1>
            </div>
        </section>
        <div class="two-col">
            <section class="summary-card stack">
                <h2>Profile</h2>
                <label><span>Name</span><input v-model="form.name"></label>
                <label><span>Email</span><input v-model="form.email" type="email"></label>
                <button class="solid-button" type="button" @click="saveProfile">Save profile</button>
            </section>
            <section class="summary-card stack">
                <h2>Password</h2>
                <label><span>Current password</span><input v-model="password.current_password" type="password"></label>
                <label><span>New password</span><input v-model="password.password" type="password"></label>
                <label><span>Confirm password</span><input v-model="password.password_confirmation" type="password"></label>
                <button class="solid-button" type="button" @click="savePassword">Change password</button>
            </section>
        </div>
        <p v-if="message" class="notice">{{ message }}</p>
    `,
};

const AboutPage = {
    template: `
        <section class="page-head">
            <div>
                <p class="eyebrow">About</p>
                <h1>Built for a real shop flow</h1>
                <p class="lead">This Vue frontend connects to Laravel API auth, products, wishlist, cart, checkout, orders, and profile endpoints.</p>
            </div>
        </section>
    `,
};

const routes = [
    { path: '/', name: 'home', component: HomePage },
    { path: '/about', name: 'about', component: AboutPage },
    { path: '/products', name: 'products', component: ProductsPage },
    { path: '/products/:id', name: 'product', component: ProductPage, props: true },
    { path: '/login', name: 'login', component: AuthPage, props: { mode: 'login' } },
    { path: '/register', name: 'register', component: AuthPage, props: { mode: 'register' } },
    { path: '/wishlist', name: 'wishlist', component: WishlistPage, meta: { requiresAuth: true } },
    { path: '/cart', name: 'cart', component: CartPage, meta: { requiresAuth: true } },
    { path: '/checkout', name: 'checkout', component: CheckoutPage, meta: { requiresAuth: true } },
    { path: '/orders', name: 'orders', component: OrdersPage, meta: { requiresAuth: true } },
    { path: '/profile', name: 'profile', component: ProfilePage, meta: { requiresAuth: true } },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to) => {
    if (!auth.ready) {
        await hydrate();
    }

    if (to.meta.requiresAuth && !auth.loggedIn) {
        return { name: 'login', query: { redirect: to.fullPath } };
    }

    if ((to.name === 'login' || to.name === 'register') && auth.loggedIn) {
        return { name: 'home' };
    }

    return true;
});

const App = {
    components: { RouterLink, RouterView },
    setup() {
        const router = useRouter();

        async function signOut() {
            await logout();
            await router.push('/');
        }

        return { auth, signOut };
    },
    template: `
        <div class="app-shell">
            <header class="site-header">
                <RouterLink class="brand" to="/">Ararat</RouterLink>
                <nav class="nav-links">
                    <RouterLink to="/products">Menu</RouterLink>
                    <RouterLink to="/about">About Us</RouterLink>
                    <RouterLink to="/about">Contact</RouterLink>
                    <RouterLink v-if="auth.loggedIn" to="/wishlist">Wishlist</RouterLink>
                    <RouterLink v-if="auth.loggedIn" to="/cart">Cart</RouterLink>
                    <RouterLink v-if="auth.loggedIn" to="/orders">Orders</RouterLink>
                    <RouterLink v-if="auth.loggedIn" to="/profile">Profile</RouterLink>
                    <RouterLink v-if="!auth.loggedIn" to="/login">Login</RouterLink>
                    <RouterLink v-if="!auth.loggedIn" to="/register">Register</RouterLink>
                    <button v-if="auth.loggedIn" class="text-button" type="button" @click="signOut">Logout</button>
                </nav>
                <a class="phone-link" href="tel:+112545678">+1 125 456 78</a>
            </header>
            <main class="app-main">
                <RouterView v-if="auth.ready" />
                <p v-else class="muted">Loading...</p>
            </main>
        </div>
    `,
};

hydrate().then(() => {
    createApp(App).use(router).mount('#app');
});
