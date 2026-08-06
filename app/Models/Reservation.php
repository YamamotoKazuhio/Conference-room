<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'meeting_room_id', 'title', 'date', 'start_time', 'end_time'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function meetingRoom()
    {
        return $this->belongsTo(MeetingRoom::class);
    }

    public function equipments()
    {
        // 第2引数の中間テーブル名だけでなく、
        // 外部キーの紐付け先が 'equipments' であることを認識させる必要があります
        return $this->belongsToMany(Equipment::class, 'reservation_equipment', 'reservation_id', 'equipment_id');
    }

    protected static function booted()
    {
        static::deleting(function ($reservation) {
            // ここで detach を呼ぶ際にもリレーションが正しく解決される必要があります
            $reservation->equipments()->detach();
        });
    }
}