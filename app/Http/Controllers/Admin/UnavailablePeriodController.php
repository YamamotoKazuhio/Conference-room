<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use App\Models\MeetingRoom;
use App\Models\UnavailablePeriod;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnavailablePeriodController extends Controller
{
    /**
     * 登録不可期間設定ページを表示
     */
    public function index()
    {
        $periods = UnavailablePeriod::with(['equipment.type'])
            ->whereNull('equipment_id')
            ->orderBy('start_date', 'desc')
            ->get();

        $rooms = MeetingRoom::orderBy('id')->get();

        return Inertia::render('Admin/UnavailablePeriods', [
            'periods' => $periods,
            'rooms' => $rooms,
        ]);
    }

    /**
     * 備品のメンテナンス・修理管理画面を表示
     */
    public function editEquipmentMaintenance(int|string $id)
    {
        $equipment = Equipment::with('type')->findOrFail($id);

        $periods = UnavailablePeriod::where('equipment_id', $equipment->id)
            ->orderBy('start_date', 'desc')
            ->get();

        return Inertia::render('Admin/Equipment/Maintenance', [
            'equipment' => $equipment,
            'periods' => $periods,
        ]);
    }

    /**
     * 修理・メンテナンス情報または登録不可期間の登録
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'equipment_id' => 'nullable|exists:equipments,id',
            'name' => 'nullable|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'repair_details' => 'nullable|string|max:1000',
            'vendor' => 'nullable|string|max:255',
            'contact' => 'nullable|string|max:255',
        ]);

        $detailText = $validated['repair_details'] ?? $validated['name'] ?? '登録不可期間';

        UnavailablePeriod::create([
            'equipment_id' => $validated['equipment_id'] ?? null,
            'name' => $validated['name'] ?? $detailText,
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'repair_details' => $validated['repair_details'] ?? null,
            'vendor' => $validated['vendor'] ?? null,
            'contact' => $validated['contact'] ?? null,
        ]);

        return back()->with('success', '修理・メンテナンス情報を登録しました。');
    }

    /**
     * 修理・メンテナンス情報または登録不可期間の更新
     */
    public function update(Request $request, int|string $id)
    {
        $unavailablePeriod = UnavailablePeriod::findOrFail($id);

        $validated = $request->validate([
            'equipment_id' => 'nullable|exists:equipments,id',
            'name' => 'nullable|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'repair_details' => 'nullable|string|max:1000',
            'vendor' => 'nullable|string|max:255',
            'contact' => 'nullable|string|max:255',
        ]);

        $detailText = $validated['repair_details'] ?? $validated['name'] ?? $unavailablePeriod->name;

        $unavailablePeriod->update([
            'equipment_id' => $validated['equipment_id'] ?? null,
            'name' => $validated['name'] ?? $detailText,
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'repair_details' => $validated['repair_details'] ?? null,
            'vendor' => $validated['vendor'] ?? null,
            'contact' => $validated['contact'] ?? null,
        ]);

        return back()->with('success', '修理・メンテナンス情報を更新しました。');
    }

    /**
     * 修理完了・登録不可期間削除（レコード削除）
     */
    public function destroy(int|string $id)
    {
        $unavailablePeriod = UnavailablePeriod::findOrFail($id);
        $unavailablePeriod->delete();

        return back()->with('success', '修理を完了（削除）しました。');
    }
}