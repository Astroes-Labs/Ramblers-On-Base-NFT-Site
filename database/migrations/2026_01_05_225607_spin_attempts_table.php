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
        Schema::create('spin_attempts', function (Blueprint $table) {
            $table->id();
            $table->string('ip');
            $table->string('fingerprint');
            $table->string('user_agent_hash');
            $table->timestamp('last_spin_at');
            $table->timestamps();

            $table->index(['ip', 'fingerprint']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('spin_attempts');
    }
};
