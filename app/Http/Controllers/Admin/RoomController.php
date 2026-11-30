<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MeetingRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoomController extends Controller
{
    // 会議室一覧表示
    public function index()
    {
        return Inertia::render('Admin/Rooms', [
            'rooms' => MeetingRoom::orderBy('id')->get(),
        ]);
    }

    // 会議室の新規追加
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'security_level' => 'nullable|string|max:50',
            'area' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'capacity' => 'nullable|integer|min:0',
        ]);

        $validated['capacity'] = $validated['capacity'] ?? 0;

        MeetingRoom::create($validated);

        return redirect()->back()->with('message', '会議室を追加しました');
    }

    // 会議室情報の更新
    public function update(Request $request, MeetingRoom $room)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'security_level' => 'nullable|string|max:50',
            'area' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'capacity' => 'nullable|integer|min:0',
        ]);

        $validated['capacity'] = $validated['capacity'] ?? 0;

        $room->update($validated);

        return redirect()->back()->with('message', '会議室情報を更新しました');
    }

    // 会議室の削除
    public function destroy(MeetingRoom $room)
    {
        $room->delete();
        return redirect()->back()->with('message', '会議室を削除しました');
    }
}