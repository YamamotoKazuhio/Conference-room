<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReservationEquipmentController extends Controller
{
    public function updateStatus(Request $request, $id)
    {
        // バリデーション：予約と備品の中間テーブルのステータスを更新
        $request->validate([
            'status' => 'required|in:reserved,renting,returned',
        ]);

        // 中間テーブル 'reservation_equipment' を更新
        $updated = DB::table('reservation_equipment')
            ->where('id', $id)
            ->update(['status' => $request->status]);

        if (!$updated) {
            return back()->withErrors(['error' => '指定された予約が見つかりませんでした。']);
        }

        return back()->with('success', 'ステータスを更新しました');
    }
}