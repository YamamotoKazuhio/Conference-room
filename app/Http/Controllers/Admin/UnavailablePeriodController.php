<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UnavailablePeriod;
use App\Models\Equipment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnavailablePeriodController extends Controller
{
    /**
     * 登録不可期間の一覧を表示（会議室全体用）
     */
    public function index()
    {
        $periods = UnavailablePeriod::globalPeriods()->get();
        
        return Inertia::render('Admin/UnavailablePeriods', [
            'periods' => $periods
        ]);
    }

    /**
     * 登録不可期間を保存（会議室閉鎖用 ＆ 備品メンテナンス用）
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'equipment_id' => 'nullable|exists:equipments,id', // 備品IDは任意（会議室全体の場合はNULL）
        ]);

        UnavailablePeriod::create($validated);

        return back()->with('message', '登録しました');
    }

    /**
     * メンテナンス期間の更新（編集用）
     */
    public function update(Request $request, $id)
    {
        $period = UnavailablePeriod::findOrFail($id);
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $period->update($validated);

        return back()->with('message', '更新しました');
    }

    /**
     * 削除処理
     */
    public function destroy($id)
    {
        $period = UnavailablePeriod::findOrFail($id);
        $period->delete();
        
        return back()->with('message', '削除しました');
    }

    /**
     * 備品メンテナンス画面の表示
     */
    public function editEquipmentMaintenance($id)
    {
        $equipment = Equipment::findOrFail($id);
        $periods = UnavailablePeriod::where('equipment_id', $id)->get();

        return Inertia::render('Admin/Equipment/Maintenance', [
            'equipment' => $equipment,
            'periods' => $periods
        ]);
    }
}