<?php

namespace App\Http\Controllers;

use App\Models\Filiere;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FiliereController extends Controller
{
    public function index(Request $request)
    {
        $query = Filiere::query()->orderByDesc('id');

        if ($request->filled('cycle')) {
            $query->where('cycle', strtolower(trim($request->query('cycle'))));
        }

        if ($request->boolean('ouverte')) {
            $query->where('inscription_ouverte', true);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $cycle = strtolower(trim((string) $request->input('cycle')));

        $data = $request->validate([
            'nom'                 => [
                'required',
                'string',
                'max:150',
                Rule::unique('filieres')->where(fn ($q) => $q->where('cycle', $cycle)),
            ],
            'cycle'               => 'required|in:licence,master,doctorat',
            'description'         => 'nullable|string',
            'inscription_ouverte' => 'boolean',
        ], [
            'nom.unique' => 'Cette filière existe déjà dans ce cycle.',
        ]);

        $filiere = Filiere::create([
            'nom'                 => trim($data['nom']),
            'cycle'               => $cycle,
            'description'         => trim((string) ($data['description'] ?? '')),
            'inscription_ouverte' => array_key_exists('inscription_ouverte', $data)
                ? (bool) $data['inscription_ouverte']
                : true,
        ]);

        return response()->json($filiere, 201);
    }

    public function destroy($id)
    {
        $filiere = Filiere::findOrFail($id);
        $filiere->delete();

        return response()->json(['message' => 'Filière supprimée.']);
    }
}