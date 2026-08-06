<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Equipment;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    /**
     * 管理者による予約の削除
     */
    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);
        
        // 削除対象の備品を取得
        $equipmentIds = $reservation->equipments->pluck('id');
        $reservation->delete();

        // 削除後に備品ステータスを戻す処理
        foreach ($equipmentIds as $eqId) {
            $hasOtherReservation = \App\Models\Reservation::whereHas('equipments', function ($q) use ($eqId) {
                $q->where('equipment_id', $eqId);
            })->exists();

            if (!$hasOtherReservation) {
                Equipment::where('id', $eqId)->update(['status' => Equipment::STATUS_WAITING]);
            }
        }

        return redirect()->back()->with('message', '予約を削除しました');
    }

    // ここに今後「会議室マスタ操作」や「メンテナンス設定」のメソッドを追加していきます
}