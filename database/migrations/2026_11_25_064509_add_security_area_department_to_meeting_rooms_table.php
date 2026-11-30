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
        Schema::table('meeting_rooms', function (Blueprint $table) {
            $table->string('security_level', 50)->nullable()->after('name');
            $table->string('area', 100)->nullable()->after('security_level');
            $table->string('department', 100)->nullable()->after('area');
            $table->dropUnique('meeting_rooms_name_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('meeting_rooms', function (Blueprint $table) {
            $table->unique('name', 'meeting_rooms_name_unique');
            $table->dropColumn(['security_level', 'area', 'department']);
        });
    }
};