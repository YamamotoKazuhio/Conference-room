<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    // ユーザー一覧表示（親サイトDBのusersを参照）
    public function index()
    {
        $users = User::on('portal')
            ->select([
                'id',
                'employee_number',
                'name',
                'full_name',
                'department',
                'role',
                'email',
                'is_admin',
            ])
            ->orderBy('id')
            ->get();

        return Inertia::render('Admin/Users', [
            'users' => $users,
        ]);
    }

    // 新規登録処理
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'full_name' => 'nullable|string|max:255',
            'employee_number' => 'nullable|string|max:255|unique:portal.users,employee_number',
            'department' => 'nullable|string|max:255',
            'role' => 'nullable|string|max:20',
            'email' => 'required|string|email|max:255|unique:portal.users,email',
            'password' => 'required|string|min:8|confirmed',
            'is_admin' => 'required|boolean',
        ]);

        User::on('portal')->create([
            'name' => $validated['name'],
            'full_name' => $validated['full_name'] ?? null,
            'employee_number' => $validated['employee_number'] ?? null,
            'department' => $validated['department'] ?? null,
            'role' => $validated['role'] ?? null,
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'is_admin' => $validated['is_admin'],
        ]);

        return redirect()->back()->with('message', 'ユーザーを登録しました');
    }

    // 更新処理
    public function update(Request $request, $id)
    {
        $user = User::on('portal')->findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'full_name' => 'nullable|string|max:255',
            'employee_number' => 'nullable|string|max:255|unique:portal.users,employee_number,' . $user->id,
            'department' => 'nullable|string|max:255',
            'role' => 'nullable|string|max:20',
            'email' => 'required|string|email|max:255|unique:portal.users,email,' . $user->id,
            'is_admin' => 'required|boolean',
        ]);

        $user->update($validated);

        return redirect()->back()->with('message', 'ユーザー情報を更新しました');
    }

    // 削除処理
    public function destroy($id)
    {
        $user = User::on('portal')->findOrFail($id);
        $user->delete();

        return redirect()->back()->with('message', 'ユーザーを削除しました');
    }
}