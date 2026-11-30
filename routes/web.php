<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\RoomController;
use App\Http\Controllers\Admin\UnavailablePeriodController;
use App\Http\Controllers\Admin\AdminReservationController;
use App\Http\Controllers\Admin\EquipmentController;
use App\Http\Controllers\Admin\EquipmentTypeController;
use App\Http\Controllers\Admin\ReservationEquipmentController;
use Inertia\Inertia;

// --- 未認証時のフォールバック用 login ルート（親ポータルへ誘導） ---
Route::get('/login', function () {
    return redirect('http://18.182.179.224/')
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache');
})->name('login');

// --- ポータルサイトからのSSO自動ログイン用エンドポイント ---
Route::get('/sso-login', function (Request $request) {
    $email = $request->query('email');
    $expires = $request->query('expires');
    $signature = $request->query('signature');

    // 1. 有効期限のチェック
    if (!$expires || now()->timestamp > $expires) {
        abort(403, 'Link expired.');
    }

    // 2. 署名の検証
    $expectedSignature = hash_hmac('sha256', $email . $expires, config('app.key'));
    if (!hash_equals($expectedSignature, $signature)) {
        abort(403, 'Invalid signature.');
    }

    // 3. ユーザーの取得とログイン処理
    $user = User::where('email', $email)->first();

    if ($user) {
        Auth::login($user);
        $request->session()->regenerate();
        
        return redirect('/dashboard');
    }

    abort(403, 'User not found.');
})->name('sso.login');

/*
|--------------------------------------------------------------------------
| 公開ルート（ゲストエリア）
|--------------------------------------------------------------------------
*/
Route::get('/', [HomeController::class, 'index'])->name('home');

/*
|--------------------------------------------------------------------------
| 認証済み・キャッシュ無効化ルート（メインシステムエリア）
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'nocache'])->group(function () {
    
    // --- ログオフ処理（確実に親ポータルへリダイレクト ＆ キャッシュ無効化） ---
    Route::match(['get', 'post'], '/logout', function (Request $request) {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        $targetUrl = 'http://18.182.179.224/';

        if ($request->header('X-Inertia')) {
            return response('', 409)
                ->header('X-Inertia-Location', $targetUrl)
                ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
                ->header('Pragma', 'no-cache');
        }

        return redirect()->to($targetUrl)
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache');
    })->name('logout');

    // カレンダー・予約管理
    Route::get('/dashboard', [ReservationController::class, 'dashboard'])->name('dashboard');
    Route::get('/dashboard/timeline/{date}', [ReservationController::class, 'timeline'])->name('timeline');
    Route::get('/dashboard/week/{date}', [ReservationController::class, 'week'])->name('dashboard.week');
    Route::post('/reservations', [ReservationController::class, 'store'])->name('reservations.store');
    Route::put('/reservations/{reservation}', [ReservationController::class, 'update'])->name('reservations.update');
    Route::delete('/reservations/{reservation}', [ReservationController::class, 'destroy'])->name('reservations.destroy');
    Route::put('/reservations/{id}/move', [ReservationController::class, 'move']);
    
    // 予約ガイドページ
    Route::get('/guide', [ReservationController::class, 'guide'])->name('guide');

    /*
    |--------------------------------------------------------------------------
    | 管理者専用ルート（auth, admin, nocache を適用）
    |--------------------------------------------------------------------------
    */
    Route::middleware(['admin'])->prefix('admin')->group(function () {
        Route::resource('users', UserController::class);
        Route::resource('rooms', RoomController::class);
        Route::resource('equipment-types', EquipmentTypeController::class);
        Route::resource('equipments', EquipmentController::class);
        
        // 中間テーブル（reservation_equipment）のステータス更新用ルート
        Route::put('/reservation-equipments/{id}/status', [ReservationEquipmentController::class, 'updateStatus'])
             ->name('admin.reservation-equipments.updateStatus');

        Route::get('/equipments/{id}/maintenance', [UnavailablePeriodController::class, 'editEquipmentMaintenance'])
             ->name('admin.equipment.maintenance');
             
        Route::get('/unavailable-periods', [UnavailablePeriodController::class, 'index'])->name('admin.unavailable.index');
        Route::post('/unavailable-periods', [UnavailablePeriodController::class, 'store'])->name('admin.unavailable.store');
        Route::put('/unavailable-periods/{period}', [UnavailablePeriodController::class, 'update'])->name('admin.unavailable.update');
        Route::delete('/unavailable-periods/{period}', [UnavailablePeriodController::class, 'destroy'])->name('admin.unavailable.destroy');
        
        Route::get('/reservations', [AdminReservationController::class, 'index'])->name('admin.reservations');
        Route::delete('reservations/{id}', [AdminReservationController::class, 'destroy'])->name('admin.reservations.destroy');
        
        Route::get('/menu', function () {
            return Inertia::render('Admin/AdminMenu');
        });
        Route::get('/guide', function () {
            return Inertia::render('Admin/AdminGuide');
        });
    });
});