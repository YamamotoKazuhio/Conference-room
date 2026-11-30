<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use App\Models\Reservation;

class ReservationController extends Controller
{
    /**
     * 管理者による予約の削除
     */
    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);

        // 削除対象の備品IDを取得して中間テーブルの紐付けを解除
        $equipmentIds = $reservation->equipments->pluck('id');
        $reservation->equipments()->detach();
        $reservation->delete();

        // 他に紐づく予約が存在しない備品は待機中ステータスへ戻す
        foreach ($equipmentIds as $eqId) {
            $hasOtherReservation = Reservation::whereHas('equipments', function ($q) use ($eqId) {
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