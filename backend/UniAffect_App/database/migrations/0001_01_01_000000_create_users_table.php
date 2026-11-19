<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // up() : ce qui est exécuté quand on lance "php artisan migrate"
    public function up(): void
    {
        // Table des utilisateurs
        Schema::create('users', function (Blueprint $table) {
            $table->id();                          // id auto-incrémenté
            $table->string('nom', 100);            // VARCHAR(100)
            $table->string('prenom', 100);
            $table->string('email')->unique();     // unique = pas de doublon
            $table->string('password');            // sera chiffré par le controller
            $table->timestamps();                  // created_at + updated_at
        });

        // Table utilisée par Laravel pour la réinitialisation de mot de passe
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // Table utilisée par Laravel pour les sessions
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    // down() : ce qui est exécuté quand on annule la migration
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};