<?php

namespace Database\Seeders;

use App\Models\Equipment;
use App\Models\EquipmentType;
use Illuminate\Database\Seeder;

class EquipmentSeeder extends Seeder
{
    public function run()
    {
        $pj = EquipmentType::where('name', 'プロジェクター')->first();
        
        if ($pj) {
            // is_active を削除し、status を指定する
            Equipment::create([
                'equipment_type_id' => $pj->id, 
                'inventory_number' => 'PJ-001', 
                'status' => 'waiting'
            ]);
            Equipment::create([
                'equipment_type_id' => $pj->id, 
                'inventory_number' => 'PJ-002', 
                'status' => 'waiting'
            ]);
        }
    }
}
