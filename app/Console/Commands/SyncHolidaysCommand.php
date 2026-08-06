<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Holiday;
use Illuminate\Support\Facades\Http;

class SyncHolidaysCommand extends Command
{
    // php artisan sync:holidays で実行できるようにする
    protected $signature = 'sync:holidays';
    protected $description = '内閣府から日本の祝日CSVを取得してデータベースに同期します';

    public function handle()
    {
        $this->info('内閣府より祝日CSVをダウンロード中...');

        // 内閣府公式の「国民の祝日」CSV URL
        $url = 'https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv';
        
        $response = Http::get($url);

        if (!$response->successful()) {
            $this->error('CSVのダウンロードに失敗しました。');
            return 1;
        }

        // SJIS から UTF-8 に変換
        $csvText = mb_convert_encoding($response->body(), 'UTF-8', 'SJIS-win');
        
        // 行に分解
        $lines = explode("\n", str_replace("\r", "", $csvText));
        
        // ヘッダー行（1行目）をスキップ
        array_shift($lines);

        $count = 0;
        foreach ($lines as $line) {
            if (empty(trim($line))) continue;

            // CSVのパース (日付,祝日名)
            $data = str_getcsv($line);
            if (count($data) < 2) continue;

            // 内閣府CSVの「2026/1/1」形式を「2026-01-01」形式に変換
            date_default_timezone_set('Asia/Tokyo');
            $dateStr = date('Y-m-d', strtotime($data[0]));
            $name = trim($data[1]);

            // データベースに保存（既存データはスキップまたは更新）
            Holiday::updateOrCreate(
                ['date' => $dateStr],
                ['name' => $name]
            );
            $count++;
        }

        $this->info("同期完了！ {$count} 件の祝日データを登録・更新しました。");
        return 0;
    }
}