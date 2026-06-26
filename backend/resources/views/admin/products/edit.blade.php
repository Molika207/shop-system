@extends('admin.layout')

@section('title', 'Edit Product')

@section('content')
    <section class="admin-panel">
        <div class="panel-head">
            <h1>Edit Product</h1>
            <a href="{{ route('admin.products.index') }}">Back</a>
        </div>

        <form method="POST" action="{{ route('admin.products.update', $product) }}" class="admin-form admin-form-grid">
            @csrf
            @method('PUT')
            <label>
                <span>Category</span>
                <select name="category_id" required>
                    @foreach ($categories as $category)
                        <option value="{{ $category->id }}" @selected(old('category_id', $product->category_id) == $category->id)>{{ $category->name }}</option>
                    @endforeach
                </select>
            </label>
            <label>
                <span>Name</span>
                <input name="name" value="{{ old('name', $product->name) }}" required>
            </label>
            <label class="full-span">
                <span>Description</span>
                <textarea name="description" rows="4">{{ old('description', $product->description) }}</textarea>
            </label>
            <label>
                <span>Price</span>
                <input name="price" type="number" step="0.01" min="0" value="{{ old('price', $product->price) }}" required>
            </label>
            <label>
                <span>Stock</span>
                <input name="stock" type="number" min="0" value="{{ old('stock', $product->stock) }}" required>
            </label>
            <label class="full-span">
                <span>Image URL</span>
                <input name="image" value="{{ old('image', $product->image) }}">
            </label>
            <button type="submit">Save Product</button>
        </form>
    </section>
@endsection
