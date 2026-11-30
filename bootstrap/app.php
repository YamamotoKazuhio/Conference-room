<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\PreventBackHistory;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Auth\AuthenticationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);

        // エイリアス（別名）の登録
        $middleware->alias([
            'nocache' => PreventBackHistory::class, 
            'admin'   => EnsureUserIsAdmin::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // 未認証時（セッション切れ・ログアウト後の戻るボタン等）の処理
        $exceptions->render(function (AuthenticationException $e, $request) {
            $targetUrl = 'http://18.182.179.224/';
            
            if ($request->inertia() || $request->expectsJson()) {
                return inertia()->location($targetUrl);
            }
            return redirect()->to($targetUrl)
                ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
                ->header('Pragma', 'no-cache');
        });
    })->create();