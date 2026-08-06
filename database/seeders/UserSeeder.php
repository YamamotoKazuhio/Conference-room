<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'admin',
            'email' => 'admin@example.com', // メールアドレスの形式を補完しました
            'password' => Hash::make('Passw0rd!'),
            'is_admin' => true, // 管理者権限を付与
        ]);
    }
}
