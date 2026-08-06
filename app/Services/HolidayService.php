<?php

namespace App\Services;

class HolidayService
{
    public function getHolidays(): array
    {
        $csvPath = storage_path('app/syukujitsu.csv');

        if (!file_exists($csvPath)) {
            return [];
        }

        $csvData = file_get_contents($csvPath);
        
        // ★ ここで Shift-JIS (SJIS-win) から UTF-8 に変換しています
        $csvData = mb_convert_encoding($csvData, 'UTF-8', 'SJIS-win');
        
        $csvData = str_replace("\r", "", $csvData);
        $lines = explode("\n", $csvData);

        $holidays = [];
        foreach ($lines as $idx => $line) {
        if ($idx === 0) continue;
        $data = str_getcsv($line);
        if (count($data) >= 2) {
            // ここで日付を一度 Carbon でパースして、format("Y-m-d") にすることで
            // 確実に 2026-06-26 のような0埋め形式に統一します
            try {
                $date = \Carbon\Carbon::parse($data[0]);
                $formattedDate = $date->format('Y-m-d');
                $holidays[$formattedDate] = $data[1];
            } catch (\Exception $e) {
                // パース失敗時はスキップ
                continue;
            }
        }
    }
    return $holidays;
    }
}