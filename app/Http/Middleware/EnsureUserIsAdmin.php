<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // ログイン済み かつ 管理者権限があるかチェック
        if ($request->user() && ($request->user()->is_admin || $request->user()->role === 'admin')) {
            return $next($request);
        }

        // 管理者でない場合はダッシュボードへリダイレクト
        return redirect('/dashboard')->with('error', '管理者権限がありません。');
    }
}