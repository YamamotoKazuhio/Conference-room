<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use App\Models\Holiday;

class UpdateHolidayCsv extends Command
{
    protected $signature = 'app:update-holiday-csv';
    protected $description = '祝日CSVをダウンロードし、テーブルを更新します。';

    public function handle()
    {
        $url = 'https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv';
        $filePath = storage_path('app/syukujitsu.csv');

        $this->info('CSVをダウンロード中...');
        $content = @file_get_contents($url);
        if ($content === false) {
            $this->error('ダウンロード失敗');
            return Command::FAILURE;
        }

        $content = mb_convert_encoding($content, 'UTF-8', 'SJIS-win');
        File::put($filePath, $content);

        $this->info('データベースをクリアして更新中...');

        // トランザクションを一切使用しない
        try {
            // ステートメントを直接発行
            DB::statement('SET FOREIGN_KEY_CHECKS=0;');
            DB::table('holidays')->truncate();
            DB::statement('SET FOREIGN_KEY_CHECKS=1;');

            $handle = fopen($filePath, 'r');
            fgetcsv($handle); // ヘッダースキップ

            while (($data = fgetcsv($handle)) !== false) {
                if (!empty($data[0])) {
                    DB::table('holidays')->insert([
                        'date' => $data[0],
                        'name' => $data[1],
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
            fclose($handle);

            $this->info('更新成功。');
            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error('エラー: ' . $e->getMessage());
            return Command::FAILURE;
        }
    }
}