<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use App\Models\EquipmentType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class EquipmentController extends Controller
{
    /**
     * 管理者チェック
     */
    private function authorizeAdmin()
    {
        if (!Auth::user()->is_admin) {
            abort(403, '管理者のみがアクセス可能です。');
        }
    }

    /**
     * 備品一覧表示
     */
    public function index()
    {
        $equipments = Equipment::with([
            'type',
            'reservations' => function ($query) {
                // 中間テーブルの id と status を取得する設定
                $query->withPivot('id', 'status')->with(['user', 'meetingRoom']);
            },
            'unavailablePeriods'
        ])->get();

        return Inertia::render('Admin/Equipment/Index', [
            'equipments' => $equipments,
            'types' => EquipmentType::all(),
        ]);
    }

    /**
     * 備品の登録
     */
    public function store(Request $request)
    {
        $this->authorizeAdmin();

        $validated = $request->validate([
            'equipment_type_id' => 'required|exists:equipment_types,id',
            'inventory_number' => 'required|string|max:50|unique:equipments,inventory_number',
            'manufacturer' => 'nullable|string|max:100',
            'product_number' => 'nullable|string|max:100',
            'product_name' => 'nullable|string|max:255',
        ]);

        Equipment::create($validated);

        return back()->with('success', '備品を登録しました。');
    }

    /**
     * 備品の更新
     */
    public function update(Request $request, $id)
    {
        $this->authorizeAdmin();

        $equipment = Equipment::findOrFail($id);

        $validated = $request->validate([
            'equipment_type_id' => 'required|exists:equipment_types,id',
            'inventory_number' => 'required|string|max:50|unique:equipments,inventory_number,' . $id,
            'manufacturer' => 'nullable|string|max:100',
            'product_number' => 'nullable|string|max:100',
            'product_name' => 'nullable|string|max:255',
        ]);

        $equipment->update($validated);

        return back()->with('success', '備品情報を更新しました。');
    }

    /**
     * 備品の削除
     */
    public function destroy($id)
    {
        $this->authorizeAdmin();

        $equipment = Equipment::findOrFail($id);

        // 予約と紐付いている場合は削除を制限
        if ($equipment->reservations()->exists()) {
            return back()->withErrors(['error' => '予約データと紐付いているため削除できません。']);
        }

        $equipment->delete();

        return back()->with('success', '備品を削除しました。');
    }
}