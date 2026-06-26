<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@shop.test'],
            [
                'name' => 'Admin User',
                'password' => 'password',
                'is_admin' => true,
            ],
        );

        $customer = User::query()->updateOrCreate(
            ['email' => 'customer@shop.test'],
            [
                'name' => 'Customer User',
                'password' => 'password',
                'is_admin' => false,
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => 'password',
                'is_admin' => false,
            ],
        );

        $products = [
            [
                'name' => 'Canvas Day Tote',
                'description' => 'A structured everyday tote with padded handles and three interior pockets.',
                'category' => 'Bags',
                'price' => 48.00,
                'stock' => 24,
                'image' => 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'name' => 'Matte Ceramic Mug',
                'description' => 'A 12 oz mug with a soft matte finish, made for slow mornings and steady desks.',
                'category' => 'Home',
                'price' => 18.00,
                'stock' => 40,
                'image' => 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'name' => 'Travel Desk Lamp',
                'description' => 'A compact rechargeable lamp with warm dimming and a fold-flat hinge.',
                'category' => 'Tech',
                'price' => 69.00,
                'stock' => 16,
                'image' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'name' => 'Linen Notebook Set',
                'description' => 'Three lay-flat notebooks with dot grid pages and stitched linen covers.',
                'category' => 'Stationery',
                'price' => 24.00,
                'stock' => 36,
                'image' => 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'name' => 'Brass Key Organizer',
                'description' => 'A slim brass organizer that keeps keys quiet and pocket-friendly.',
                'category' => 'Accessories',
                'price' => 32.00,
                'stock' => 28,
                'image' => 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'name' => 'Glass Pour Over Kit',
                'description' => 'A clear brewer, reusable filter, and server set for precise coffee rituals.',
                'category' => 'Home',
                'price' => 76.00,
                'stock' => 12,
                'image' => 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
            ],
        ];

        foreach ($products as $product) {
            $category = Category::query()->firstOrCreate(['name' => $product['category']]);

            Product::query()->updateOrCreate(
                ['name' => $product['name']],
                [
                    'category_id' => $category->id,
                    'description' => $product['description'],
                    'price' => $product['price'],
                    'stock' => $product['stock'],
                    'image' => $product['image'],
                ],
            );
        }

        $order = \App\Models\Order::query()->updateOrCreate(
            ['user_id' => $customer->id, 'status' => 'pending'],
            ['total_price' => 84.00],
        );

        if (! $order->items()->exists()) {
            $dayTote = Product::query()->where('name', 'Canvas Day Tote')->first();
            $mug = Product::query()->where('name', 'Matte Ceramic Mug')->first();

            if ($dayTote) {
                $order->items()->create([
                    'product_id' => $dayTote->id,
                    'quantity' => 1,
                    'price' => $dayTote->price,
                ]);
            }

            if ($mug) {
                $order->items()->create([
                    'product_id' => $mug->id,
                    'quantity' => 2,
                    'price' => $mug->price,
                ]);
            }
        }
    }
}
