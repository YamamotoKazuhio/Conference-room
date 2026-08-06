<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\RoomController;
use App\Http\Controllers\Admin\UnavailablePeriodController;
use App\Http\Controllers\Admin\AdminReservationController;
use App\Http\Controllers\Admin\EquipmentController;
use App\Http\Controllers\Admin\EquipmentTypeController;
use App\Http\Controllers\Admin\ReservationEquipmentController; // 新規追加
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| 公開ルート（ゲストエリア）
|--------------------------------------------------------------------------
*/
Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware(['guest'])->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [LoginController::class, 'login']);
});

/*
|--------------------------------------------------------------------------
| 認証済み・キャッシュ無効化ルート（メインシステムエリア）
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'nocache'])->group(function () {
    
    // ログアウト処理
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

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
    | 管理者専用ルート
    |--------------------------------------------------------------------------
    */
    Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
        Route::resource('users', UserController::class);
        Route::resource('rooms', RoomController::class);
        Route::resource('equipment-types', EquipmentTypeController::class);
        Route::resource('equipments', EquipmentController::class);
        
        // 【修正箇所】中間テーブル（reservation_equipment）のステータス更新用ルート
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