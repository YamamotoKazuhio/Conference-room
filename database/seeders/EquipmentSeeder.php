<?php

namespace Database\Seeders;

use App\Models\Equipment;
use App\Models\EquipmentType;
use Illuminate\Database\Seeder;

class EquipmentSeeder extends Seeder
{
    /**
     * 備品種別（10種類）× 各5アイテム（計50件）の初期データ投入
     */
    public function run(): void
    {
        $typeDefinitions = [
            [
                'name' => 'プロジェクター',
                'prefix' => 'PJ',
                'count' => 5,
                'manufacturer' => 'EPSON',
                'product_number' => 'EB-W06',
                'product_name' => 'ビジネスプロジェクター',
            ],
            [
                'name' => 'モニター',
                'prefix' => 'MN',
                'count' => 5,
                'manufacturer' => 'I-O DATA',
                'product_number' => 'LCD-AH241EDB',
                'product_name' => '23.8型ワイド液晶ディスプレイ',
            ],
            [
                'name' => 'Webカメラ',
                'prefix' => 'WC',
                'count' => 5,
                'manufacturer' => 'Logicool',
                'product_number' => 'C920n',
                'product_name' => 'HD Pro Webcam',
            ],
            [
                'name' => 'スピーカーフォン',
                'prefix' => 'SP',
                'count' => 5,
                'manufacturer' => 'YAMAHA',
                'product_number' => 'YVC-200',
                'product_name' => 'ユニファイドコミュニケーションスピーカーフォン',
            ],
            [
                'name' => 'HDMIケーブル',
                'prefix' => 'HD',
                'count' => 5,
                'manufacturer' => 'ELECOM',
                'product_number' => 'DH-HD14E20/BK',
                'product_name' => 'スタンダードHDMIケーブル 2.0m',
            ],
            [
                'name' => 'ワイヤレスマイク',
                'prefix' => 'WM',
                'count' => 5,
                'manufacturer' => 'SHURE',
                'product_number' => 'BLX24/PG58',
                'product_name' => 'ワイヤレスマイクシステム',
            ],
            [
                'name' => 'ホワイトボード',
                'prefix' => 'WB',
                'count' => 5,
                'manufacturer' => 'PLUS',
                'product_number' => 'VS2-1209SSJ',
                'product_name' => '壁掛ホワイトボード',
            ],
            [
                'name' => 'レーザーポインター',
                'prefix' => 'LP',
                'count' => 5,
                'manufacturer' => 'KOKUYO',
                'product_number' => 'ELA-R41D',
                'product_name' => 'レーザーポインター（赤色光）',
            ],
            [
                'name' => '延長コード',
                'prefix' => 'PT',
                'count' => 5,
                'manufacturer' => 'SANWA SUPPLY',
                'product_number' => 'TAP-EX2105',
                'product_name' => '電源延長コード 5m',
            ],
            [
                'name' => 'ノートPCスタンド',
                'prefix' => 'PS',
                'count' => 5,
                'manufacturer' => 'BoYata',
                'product_number' => 'N21',
                'product_name' => 'アルミ合金ノートPCスタンド',
            ],
        ];

        foreach ($typeDefinitions as $definition) {
            $type = EquipmentType::updateOrCreate(
                ['name' => $definition['name']],
                ['name' => $definition['name']]
            );

            for ($i = 1; $i <= $definition['count']; $i++) {
                $inventoryNumber = sprintf('%s-%03d', $definition['prefix'], $i);

                Equipment::updateOrCreate(
                    ['inventory_number' => $inventoryNumber],
                    [
                        'equipment_type_id' => $type->id,
                        'inventory_number' => $inventoryNumber,
                        'manufacturer' => $definition['manufacturer'],
                        'product_number' => $definition['product_number'],
                        'product_name' => $definition['product_name'],
                    ]
                );
            }
        }
    }
}