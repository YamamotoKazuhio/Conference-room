<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class NoCacheMiddleware
{
    /**
     * リクエストの処理とレスポンスへのヘッダー付与
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 先に次の処理（コントローラーなど）を実行し、レスポンスを受け取る
        $response = $next($request);

        // レスポンスヘッダーにキャッシュ無効化の設定を強制注入する
        $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        $response->headers->set('Pragma', 'no-cache');
        $response->headers->set('Expires', 'Sat, 26 Jul 1997 05:00:00 GMT');

        return $response;
    }
}