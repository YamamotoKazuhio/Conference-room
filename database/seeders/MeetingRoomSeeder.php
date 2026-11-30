<?php

namespace Database\Seeders;

use App\Models\MeetingRoom;
use Illuminate\Database\Seeder;

class MeetingRoomSeeder extends Seeder
{
    public function run(): void
    {
        $rooms = [
            ['security_level' => 'A', 'area' => '本館', 'department' => '-', 'name' => '応接室１', 'capacity' => 6, 'is_default' => 1],
            ['security_level' => 'A', 'area' => '本館', 'department' => '-', 'name' => '応接室２', 'capacity' => 6, 'is_default' => 1],
            ['security_level' => 'A', 'area' => '本館', 'department' => '-', 'name' => '大会議室', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'A', 'area' => '本館', 'department' => '-', 'name' => '集会所', 'capacity' => 30, 'is_default' => 1],
            ['security_level' => 'A', 'area' => '本館', 'department' => '-', 'name' => '食堂', 'capacity' => 50, 'is_default' => 1],
            ['security_level' => 'B', 'area' => '本館', 'department' => '総務部', 'name' => '会議室１', 'capacity' => 8, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '本館', 'department' => '総務部', 'name' => '会議室２', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'B', 'area' => '本館', 'department' => '営業部', 'name' => '会議室１', 'capacity' => 8, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '本館', 'department' => '営業部', 'name' => '会議室２', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'B', 'area' => '開発棟', 'department' => '開発部', 'name' => '会議室１', 'capacity' => 8, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '開発棟', 'department' => '開発部', 'name' => '会議室２', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'B', 'area' => '製造棟', 'department' => '製造部', 'name' => '会議室１', 'capacity' => 8, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '製造棟', 'department' => '製造部', 'name' => '会議室２', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '開発棟', 'department' => 'システム部', 'name' => '会議室１', 'capacity' => 8, 'is_default' => 1],
            ['security_level' => 'C', 'area' => '開発棟', 'department' => 'システム部', 'name' => '会議室２', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'D', 'area' => '本館', 'department' => '総務部', 'name' => '役員会議室１', 'capacity' => 10, 'is_default' => 1],
            ['security_level' => 'D', 'area' => '本館', 'department' => '総務部', 'name' => '役員会議室２', 'capacity' => 10, 'is_default' => 1],
        ];

        foreach ($rooms as $room) {
            MeetingRoom::updateOrCreate(
                [
                    'name' => $room['name'],
                    'area' => $room['area'],
                    'department' => $room['department'],
                ],
                $room
            );
        }
    }
}