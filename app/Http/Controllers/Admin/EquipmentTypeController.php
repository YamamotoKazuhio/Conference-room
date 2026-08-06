<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EquipmentType;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EquipmentTypeController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Equipment/Types', [
            'types' => EquipmentType::all()
        ]);
    }

    public function store(Request $request)
    {
        // 既存の名前と重複しないようにバリデーション
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:equipment_types,name'
        ]);

        EquipmentType::create($validated);

        return back()->with('success', '備品種別を追加しました。');
    }
}
