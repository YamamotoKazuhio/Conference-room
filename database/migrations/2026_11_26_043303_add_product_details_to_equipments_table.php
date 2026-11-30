<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('equipments', function (Blueprint $table) {
            $table->string('manufacturer', 100)->nullable()->after('inventory_number');
            $table->string('product_number', 100)->nullable()->after('manufacturer');
            $table->string('product_name', 255)->nullable()->after('product_number');
        });
    }

    public function down(): void
    {
        Schema::table('equipments', function (Blueprint $table) {
            $table->dropColumn(['manufacturer', 'product_number', 'product_name']);
        });
    }
};