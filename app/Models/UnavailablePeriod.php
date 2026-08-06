<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class UnavailablePeriod extends Model
{
    /**
     * 複数代入可能な属性
     */
    protected $fillable = [
        'name', 
        'start_date', 
        'end_date', 
        'start_time', 
        'end_time', 
        'equipment_id'
    ];

    /**
     * 備品とのリレーション（belongsTo）
     */
    public function equipment()
    {
        return $this->belongsTo(Equipment::class, 'equipment_id');
    }

    /**
     * スコープ：全体閉鎖期間（備品IDが設定されていないデータ）を抽出
     * 用途：/admin/unavailable-periods での表示用
     */
    public function scopeGlobalPeriods(Builder $query): Builder
    {
        return $query->whereNull('equipment_id');
    }

    /**
     * スコープ：備品メンテナンス期間（備品IDが設定されているデータ）を抽出
     * 用途：備品管理画面での表示用
     */
    public function scopeEquipmentPeriods(Builder $query): Builder
    {
        return $query->whereNotNull('equipment_id');
    }
}
