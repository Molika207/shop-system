@extends('admin.layout')

@section('title', 'Edit Category')

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>Edit Category</h1>
            <a href="{{ route('admin.categories.index') }}">Back</a>
        </div>

        <form method="POST" action="{{ route('admin.categories.update', $category) }}" class="admin-form">
            @csrf
            @method('PUT')
            <label>
                <span>Name</span>
                <input name="name" value="{{ old('name', $category->name) }}" required>
            </label>
            <button type="submit">Save Category</button>
        </form>
    </section>
@endsection
