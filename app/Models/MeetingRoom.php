<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MeetingRoom extends Model
{
    use HasFactory;

    // 一括画面登録（Mass Assignment）を許可するカラムを指定
    protected $fillable = [
        'name',
        'security_level',
        'area',
        'department',
        'capacity',
        'is_default',
    ];

    // 1つの会議室は複数の予約を持つ（リレーション定義）
    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }
}