<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class LoginController extends Controller
{
    /**
     * ログイン画面の表示
     */
    public function showLoginForm()
    {
        // ※ React(Inertia)想定。Bladeの場合は view('auth.login') に変更してください。
        return Inertia::render('Auth/Login');
    }

    /**
     * ログイン処理（SSO風メール・パスワード認証）
     */
    public function login(Request $request)
    {
        // 1. バリデーション
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        // 2. 認証試行
        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            // セッション固定攻撃対策のためにセッションを再生成
            $request->session()->regenerate();

            // カレンダーメイン画面へリダイレクト
            return redirect()->intended(route('dashboard'));
        }

        // 認証失敗時のエラー返却
        throw ValidationException::withMessages([
            'email' => __('auth.failed'),
        ]);
    }

    /**
     * ログアウト処理
     */
    public function logout(Request $request)
    {
        // ログアウト実行
        Auth::logout();

        // 現在のセッションデータをクリア
        $request->session()->invalidate();
        // CSRFトークンを再生成
        $request->session()->regenerateToken();

        // ログオフ後は要件通りトップページへリダイレクト
        return redirect('/');
    }
}