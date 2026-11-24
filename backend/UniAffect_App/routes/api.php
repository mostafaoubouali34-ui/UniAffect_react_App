<?php

use App\Http\Controllers\AffectationController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\FiliereController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ============ ROUTES PUBLIQUES ============
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ============ ROUTES PROTÉGÉES (SANCTUM) ============
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Filières disponibles (utilisé par AjouterFiliere et Formationdisponible)
    Route::get('/filieres', [FiliereController::class, 'index']);
    Route::post('/filieres/{id}/postuler', [AffectationController::class, 'postuler']);

    // Documents étudiant
    Route::prefix('document')->group(function () {
        Route::get('/', [DocumentController::class, 'show']);
        Route::post('/', [DocumentController::class, 'store']);
        Route::get('/file/{field}', [DocumentController::class, 'file']);
        Route::delete('/file/{field}', [DocumentController::class, 'destroyFile']);
    });

    // ============ ROUTES RÉSERVÉES À L'ADMIN ============
    Route::prefix('admin')->group(function () {
        $ensureAdmin = function (Request $request) {
            $user = $request->user();
            if (!$user || (method_exists($user, 'isAdmin') && !$user->isAdmin())) {
                return response()->json(['message' => 'Accès réservé à l\'administrateur.'], 403);
            }
            return null;
        };

        // Inscriptions (GestionInscription)
        Route::get('/inscriptions', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json(['message' => 'Liste des inscriptions admin']);
        });

        Route::patch('/inscriptions/{id}/valider', function (Request $request, $id) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json(['message' => "Inscription {$id} validée"]);
        });

        Route::patch('/inscriptions/{id}/rejeter', function (Request $request, $id) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json(['message' => "Inscription {$id} rejetée"]);
        });

        // Filières (AjouterFiliere)
        Route::get('/filieres', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return app(FiliereController::class)->index($request);
        });

        Route::post('/filieres', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return app(FiliereController::class)->store($request);
        });

        Route::delete('/filieres/{id}', function (Request $request, $id) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return app(FiliereController::class)->destroy($id);
        });

        // Affectations (AffectationFiliere)
        Route::get('/affectations', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return app(AffectationController::class)->index($request);
        });

        Route::post('/affectations', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json([
                'message' => 'Affectation enregistrée',
                'data'    => $request->all(),
            ], 201);
        });
    });
});