@extends('admin.layout')

@section('title', 'New Category')

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>New Category</h1>
            <a href="{{ route('admin.categories.index') }}">Back</a>
        </div>

        <form method="POST" action="{{ route('admin.categories.store') }}" class="admin-form">
            @csrf
            <label>
                <span>Name</span>
                <input name="name" value="{{ old('name') }}" required>
            </label>
            <button type="submit">Create Category</button>
        </form>
    </section>
@endsection
