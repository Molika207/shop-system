<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <title>@yield('title', 'Admin') - Shop System</title>
        @vite(['backend/resources/css/app.css'])
    </head>
    <body class="admin-app">
        <div class="admin-shell">
            @include('admin.partials.nav')
            <main class="admin-main">
                @if (session('status'))
                    <div class="flash-success">{{ session('status') }}</div>
                @endif

                @if ($errors->any())
                    <div class="flash-error">{{ $errors->first() }}</div>
                @endif

                @yield('content')
            </main>
        </div>
    </body>
</html>
