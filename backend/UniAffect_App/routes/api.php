<?php

use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DocumentController;

// ============ ROUTES PUBLIQUES ============
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ============ ROUTES PROTÉGÉES (SANCTUM) ============
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // ============ ROUTES RÉSERVÉES À L'ADMIN ============
    Route::middleware('ability:admin')->prefix('admin')->group(function () {
        // Vérification côté route en plus de l'ability Sanctum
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
            return response()->json(['message' => 'Liste des filières']);
        });

        Route::post('/filieres', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json([
                'message' => 'Filière ajoutée',
                'data'    => $request->all(),
            ], 201);
        });

        // Affectations (AffectationFiliere)
        Route::get('/affectations', function (Request $request) use ($ensureAdmin) {
            if ($denied = $ensureAdmin($request)) return $denied;
            return response()->json(['message' => 'Liste des affectations']);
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


Route::middleware('auth:sanctum')->prefix('document')->group(function () {
    Route::get('/', [DocumentController::class, 'show']);
    Route::post('/', [DocumentController::class, 'store']);
    Route::get('/file/{field}', [DocumentController::class, 'file']);
    Route::delete('/file/{field}', [DocumentController::class, 'destroyFile']);
});