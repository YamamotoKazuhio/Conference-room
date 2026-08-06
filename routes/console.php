<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// 既存のコマンド
Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// 祝日CSV更新（毎週水曜 15:00）
Schedule::command('app:update-holiday-csv')
    ->wednesdays()
    ->at('15:00')
    ->appendOutputTo(storage_path('logs/updateholiday.log'))
    ->withoutOverlapping();