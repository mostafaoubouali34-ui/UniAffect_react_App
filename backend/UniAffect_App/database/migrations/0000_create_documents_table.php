<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('niveau', ['bac', 'deug', 'licence', 'master'])->default('bac');

            $table->string('photo')->nullable();
            $table->string('cin')->nullable();
            $table->string('bac')->nullable();
            $table->string('releve_bac')->nullable();

            $table->string('deug')->nullable();
            $table->string('releve_deug_1_2')->nullable();
            $table->string('releve_deug_3_4')->nullable();

            $table->string('licence')->nullable();
            $table->string('releve_licence')->nullable();

            $table->string('master')->nullable();
            $table->string('releve_master')->nullable();
            $table->string('cv')->nullable();
            $table->string('lettre')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};