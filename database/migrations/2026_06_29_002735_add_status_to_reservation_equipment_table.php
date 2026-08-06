<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('reservation_equipment', function (Blueprint $table) {
            // ステータスを管理するカラムを追加
            // 'reserved'(予約済み), 'renting'(貸出中), 'returned'(返却済み) 等を想定
            $table->string('status')->default('reserved')->after('equipment_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservation_equipment', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};