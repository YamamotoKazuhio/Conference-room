<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('unavailable_periods', function (Blueprint $table) {
            if (!Schema::hasColumn('unavailable_periods', 'repair_details')) {
                $table->text('repair_details')->nullable()->after('end_date');
            }
            if (!Schema::hasColumn('unavailable_periods', 'vendor')) {
                $table->string('vendor', 255)->nullable()->after('repair_details');
            }
            if (!Schema::hasColumn('unavailable_periods', 'contact')) {
                $table->string('contact', 255)->nullable()->after('vendor');
            }
        });
    }

    public function down(): void
    {
        Schema::table('unavailable_periods', function (Blueprint $table) {
            $table->dropColumn(['repair_details', 'vendor', 'contact']);
        });
    }
};