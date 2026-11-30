<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Equipment extends Model
{
    use HasFactory;

    protected $table = 'equipments';

    // 今後、個別の貸出管理は中間テーブル（reservation_equipment）で行うため
    // モデル側のステータス定数や更新メソッドは不要となります。
    // 必要に応じて将来的に削除してください。

    protected $fillable = [
        'equipment_type_id',
        'inventory_number',
        'manufacturer',
        'product_number',
        'product_name',
        // 'status' は使用しないため、$fillable から削除しました
    ];

    /**
     * EquipmentTypeとのリレーション
     */
    public function type()
    {
        return $this->belongsTo(EquipmentType::class, 'equipment_type_id');
    }

    /**
     * 予約とのリレーション
     * ※withPivot('status')を追加することで、中間テーブルのステータスにアクセス可能になります
     */
    public function reservations()
    {
        return $this->belongsToMany(Reservation::class, 'reservation_equipment', 'equipment_id', 'reservation_id')
            ->withPivot('status')
            ->withTimestamps();
    }

    /**
     * メンテナンス期間とのリレーション
     */
    public function unavailablePeriods(): HasMany
    {
        return $this->hasMany(UnavailablePeriod::class, 'equipment_id');
    }
}