<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('filieres', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 150);
            $table->enum('cycle', ['licence', 'master', 'doctorat'])->default('master');
            $table->text('description')->nullable();
            $table->boolean('inscription_ouverte')->default(true);
            $table->timestamps();

            $table->unique(['nom', 'cycle']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('filieres');
    }
};