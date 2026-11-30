<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Holiday;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. 既存の祝日データ登録処理
        $this->seedHolidays();

        // 2. 備品管理用のシーダーを実行
        $this->call([
            //UserSeeder::class,
            //EquipmentTypeSeeder::class,
            EquipmentSeeder::class,
            MeetingRoomSeeder::class,
        ]);
    }

    private function seedHolidays()
    {
        $csvPath = storage_path('app/syukujitsu.csv');

        if (!file_exists($csvPath)) {
            $this->command->error('syukujitsu.csv が storage/app/ に見つかりません。');
            return;
        }

        $csvData = file_get_contents($csvPath);
        $csvData = mb_convert_encoding($csvData, 'UTF-8', 'SJIS-win');
        $lines = explode("\n", $csvData);
        
        foreach ($lines as $idx => $line) {
            if ($idx === 0 || empty(trim($line))) continue; 
            $row = str_getcsv($line);
            if (isset($row[0]) && isset($row[1])) {
                try {
                    Holiday::updateOrCreate(
                        ['date' => Carbon::parse($row[0])->format('Y-m-d')],
                        ['name' => $row[1]]
                    );
                } catch (\Exception $e) {
                    continue;
                }
            }
        }
        $this->command->info('祝日データを登録しました！');
    }
}