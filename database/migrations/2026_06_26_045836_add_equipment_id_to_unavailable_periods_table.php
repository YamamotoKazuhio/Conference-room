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
        Schema::table('unavailable_periods', function (Blueprint $table) {
            $table->unsignedBigInteger('equipment_id')->nullable(); // 特定の備品を指定
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('unavailable_periods', function (Blueprint $table) {
            //
        });
    }
};
