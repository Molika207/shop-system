<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Login - Shop System</title>
        @vite(['backend/resources/css/app.css'])
    </head>
    <body class="auth-page">
        <main class="login-screen">
            <section class="login-media" aria-hidden="true">
                <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80" alt="">
            </section>
            <section class="login-panel">
                <p class="eyebrow">Shop System</p>
                <h1>Login first</h1>
                <p class="login-copy">Enter your account to open the shop home page.</p>

                @if ($errors->any())
                    <div class="form-alert">{{ $errors->first() }}</div>
                @endif

                <form method="POST" action="{{ route('login.store') }}" class="login-form">
                    @csrf
                    <label>
                        <span>Email</span>
                        <input name="email" type="email" value="{{ old('email', 'test@example.com') }}" required autofocus>
                    </label>
                    <label>
                        <span>Password</span>
                        <input name="password" type="password" value="password" required>
                    </label>
                    <label class="remember-row">
                        <input name="remember" type="checkbox" value="1">
                        <span>Remember me</span>
                    </label>
                    <button type="submit">Login</button>
                </form>
            </section>
        </main>
    </body>
</html>
