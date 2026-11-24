<?php

namespace App\Http\Controllers;

use App\Models\Filiere;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AffectationController extends Controller
{
    public function index(Request $request)
    {
        try {
            $filieres = Filiere::orderBy('id', 'desc')->get([
                'id',
                'nom',
                'cycle',
                'description',
                'inscription_ouverte',
            ]);

            $filieresById = $filieres->keyBy('id');
            $etudiants = collect();
            $hasUserCne = Schema::hasTable('users') && Schema::hasColumn('users', 'cne');

            // Helper pour formater un étudiant avec la filière et son cycle
            $pushEtudiant = function ($row, $filiereNom, $filiereCycle = null, $filiereId = null) use (&$etudiants, $filieresById) {
                $nomFiliere = trim((string) ($filiereNom ?? ''));
                if ($nomFiliere === '') {
                    return;
                }

                $matchedFiliere = $filiereId ? $filieresById->get($filiereId) : null;
                $cycleFinal = $filiereCycle ?? ($matchedFiliere->cycle ?? null);

                $etudiants->push([
                    'id'               => $row->id,
                    'cne'              => !empty($row->cne) ? $row->cne : ('ETU-' . $row->id),
                    'nom'              => $row->nom ?? '',
                    'prenom'           => $row->prenom ?? '',
                    'email'            => $row->email ?? '',
                    'filiere_id'       => $filiereId,
                    'filiere_actuelle' => $nomFiliere,
                    'cycle'            => $cycleFinal,
                ]);
            };

            // Cas A : table `affectations`
            if (Schema::hasTable('affectations')) {
                $hasFiliereId = Schema::hasColumn('affectations', 'filiere_id');

                if ($hasFiliereId) {
                    $selects = [
                        'users.id',
                        'users.nom',
                        'users.prenom',
                        'users.email',
                        'affectations.filiere_id',
                        'filieres.nom as filiere_nom',
                        'filieres.cycle as filiere_cycle',
                    ];
                    if ($hasUserCne) {
                        $selects[] = 'users.cne';
                    }

                    $rows = DB::table('affectations')
                        ->join('users', 'affectations.user_id', '=', 'users.id')
                        ->leftJoin('filieres', 'affectations.filiere_id', '=', 'filieres.id')
                        ->select($selects)
                        ->orderBy('users.nom')
                        ->get();

                    foreach ($rows as $row) {
                        $pushEtudiant($row, $row->filiere_nom, $row->filiere_cycle, $row->filiere_id);
                    }
                }
            }

            // Cas B : table `inscriptions` (où l'étudiant s'inscrit dans une filière)
            if (Schema::hasTable('inscriptions')) {
                $hasFiliereId = Schema::hasColumn('inscriptions', 'filiere_id');
                $hasFiliereNom = Schema::hasColumn('inscriptions', 'filiere');

                if ($hasFiliereId) {
                    $selects = [
                        'users.id',
                        'users.nom',
                        'users.prenom',
                        'users.email',
                        'inscriptions.filiere_id',
                        'filieres.nom as filiere_nom',
                        'filieres.cycle as filiere_cycle',
                    ];
                    if ($hasUserCne) {
                        $selects[] = 'users.cne';
                    }

                    $rows = DB::table('inscriptions')
                        ->join('users', 'inscriptions.user_id', '=', 'users.id')
                        ->leftJoin('filieres', 'inscriptions.filiere_id', '=', 'filieres.id')
                        ->select($selects)
                        ->orderBy('users.nom')
                        ->get();

                    foreach ($rows as $row) {
                        $pushEtudiant($row, $row->filiere_nom, $row->filiere_cycle, $row->filiere_id);
                    }
                } elseif ($hasFiliereNom) {
                    $selects = [
                        'users.id',
                        'users.nom',
                        'users.prenom',
                        'users.email',
                        'inscriptions.filiere as filiere_nom',
                    ];
                    if ($hasUserCne) {
                        $selects[] = 'users.cne';
                    }

                    $rows = DB::table('inscriptions')
                        ->join('users', 'inscriptions.user_id', '=', 'users.id')
                        ->select($selects)
                        ->orderBy('users.nom')
                        ->get();

                    foreach ($rows as $row) {
                        $matched = $filieres->first(
                            fn ($f) => mb_strtolower(trim($f->nom)) === mb_strtolower(trim($row->filiere_nom))
                        );

                        $pushEtudiant(
                            $row,
                            $row->filiere_nom,
                            $matched->cycle ?? null,
                            $matched->id ?? null
                        );
                    }
                }
            }

            // Éviter les doublons par étudiant + filière
            $etudiantsUnique = $etudiants
                ->unique(fn ($item) => $item['id'] . '|' . mb_strtolower(trim($item['filiere_actuelle'])))
                ->values();

            return response()->json([
                'filieres'  => $filieres,
                'etudiants' => $etudiantsUnique,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'file'    => basename($e->getFile()),
                'line'    => $e->getLine(),
            ], 500);
        }
    }

    public function postuler(Request $request, $id)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'Non authentifié.'], 401);
            }

            $filiere = Filiere::findOrFail($id);

            if (!Schema::hasTable('inscriptions')) {
                return response()->json([
                    'message' => 'La table `inscriptions` n\'existe pas encore dans la base de données.',
                ], 500);
            }

            $exists = DB::table('inscriptions')
                ->where('user_id', $user->id)
                ->where('filiere_id', $filiere->id)
                ->exists();

            $now = now();

            if ($exists) {
                $updateData = ['updated_at' => $now];
                if (Schema::hasColumn('inscriptions', 'statut')) {
                    $updateData['statut'] = 'en_attente';
                }

                DB::table('inscriptions')
                    ->where('user_id', $user->id)
                    ->where('filiere_id', $filiere->id)
                    ->update($updateData);
            } else {
                $insertData = [
                    'user_id'    => $user->id,
                    'filiere_id' => $filiere->id,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                if (Schema::hasColumn('inscriptions', 'statut')) {
                    $insertData['statut'] = 'en_attente';
                }

                DB::table('inscriptions')->insert($insertData);
            }

            return response()->json([
                'message' => 'Candidature enregistrée avec succès.',
                'filiere' => [
                    'id'    => $filiere->id,
                    'nom'   => $filiere->nom,
                    'cycle' => $filiere->cycle,
                ],
                'etudiant' => [
                    'id'     => $user->id,
                    'cne'    => $user->cne ?? ('ETU-' . $user->id),
                    'nom'    => $user->nom,
                    'prenom' => $user->prenom,
                    'email'  => $user->email,
                ],
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'file'    => basename($e->getFile()),
                'line'    => $e->getLine(),
            ], 500);
        }
    }
}