<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\MeetingRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminReservationController extends Controller
{
    public function index()
    {
        // 全予約をユーザー情報と会議室情報付きで取得（日付の新しい順）
        $reservations = Reservation::with(['user', 'meetingRoom'])
            ->orderBy('date', 'desc')
            ->orderBy('start_time', 'asc')
            ->get();

        return Inertia::render('Admin/ReservationList', [
            'reservations' => $reservations,
            'rooms' => MeetingRoom::all()
        ]);
    }
}
