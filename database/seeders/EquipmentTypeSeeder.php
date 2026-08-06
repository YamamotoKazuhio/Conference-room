<?php

namespace Database\Seeders;

use App\Models\EquipmentType;
use Illuminate\Database\Seeder;

class EquipmentTypeSeeder extends Seeder
{
    public function run()
    {
        $types = ['プロジェクター', 'ホワイトボード', '延長コード', 'ポインター'];
        foreach ($types as $type) {
            EquipmentType::create(['name' => $type]);
        }
    }
}
