<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MeetingRoom;

class MeetingRoomSeeder extends Seeder
{
    public function run(): void
    {
        $rooms = [
            '応接室１', '応接室２',
            '大会議室',
            '会議室１', '会議室２', '会議室３', '会議室４',
            '会議室５', '会議室６', '会議室７', '会議室８'
        ];

        foreach ($rooms as $room) {
            MeetingRoom::updateOrCreate(
                ['name' => $room],
                ['is_default' => true]
            );
        }
    }
}