<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    // ============ INSCRIPTION ============
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom'      => 'required|string|max:100',
            'prenom'   => 'required|string|max:100',
            'email'    => [
                'required',
                'email',
                'unique:users,email',
                Rule::notIn(['admin@gmail.com']),
            ],
            'password' => 'required|string|min:8|confirmed',
        ], [
            'email.not_in' => 'Cette adresse email est réservée.',
        ]);

        $userData = [
            'nom'      => $data['nom'],
            'prenom'   => $data['prenom'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
        ];

        // Décommente la ligne suivante si tu ajoutes une colonne `role` à la table `users` :
        // $userData['role'] = 'etudiant';

        $user = User::create($userData);

        return response()->json([
            'message' => 'Compte créé avec succès.',
            'user'    => $user,
        ], 201);
    }

    // ============ CONNEXION ============
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie.',
            'user'    => $user,
            'token'   => $token,
        ]);
    }

    // ============ DÉCONNEXION ============
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté.']);
    }

    // ============ UTILISATEUR CONNECTÉ ============
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}