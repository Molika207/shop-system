@extends('admin.layout')

@section('title', 'New Product')

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>New Product</h1>
            <a href="{{ route('admin.products.index') }}">Back</a>
        </div>

        <form method="POST" action="{{ route('admin.products.store') }}" class="admin-form admin-form-grid">
            @csrf
            <label>
                <span>Category</span>
                <select name="category_id" required>
                    <option value="">Select category</option>
                    @foreach ($categories as $category)
                        <option value="{{ $category->id }}" @selected(old('category_id') == $category->id)>{{ $category->name }}</option>
                    @endforeach
                </select>
            </label>
            <label>
                <span>Name</span>
                <input name="name" value="{{ old('name') }}" required>
            </label>
            <label class="full-span">
                <span>Description</span>
                <textarea name="description" rows="4">{{ old('description') }}</textarea>
            </label>
            <label>
                <span>Price</span>
                <input name="price" type="number" step="0.01" min="0" value="{{ old('price') }}" required>
            </label>
            <label>
                <span>Stock</span>
                <input name="stock" type="number" min="0" value="{{ old('stock', 0) }}" required>
            </label>
            <label class="full-span">
                <span>Image URL</span>
                <input name="image" value="{{ old('image') }}">
            </label>
            <button type="submit">Create Product</button>
        </form>
    </section>
@endsection
