<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Routes PUBLIQUES (accessibles sans être connecté)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes PROTÉGÉES (il faut envoyer un token valide)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});