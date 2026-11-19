<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    // Vérifie si la tentative correspond au compte admin unique
    private function isAdminCredentials(string $email, string $password): bool
    {
        return strtolower(trim($email)) === 'admin@gmail.com' && $password === 'admin';
    }

    // Vérifie si l'utilisateur a les droits admin
    private function isAdminUser(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return strtolower((string) $user->email) === 'admin@gmail.com'
            || ($user->role ?? null) === 'admin';
    }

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
            'email'    => strtolower(trim($data['email'])),
            'password' => Hash::make($data['password']),
        ];

        if (Schema::hasColumn('users', 'role')) {
            $userData['role'] = 'etudiant';
        }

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

        $email = strtolower(trim($data['email']));
        $password = $data['password'];

        // Connexion directe avec le compte admin : admin@gmail.com / admin
        if ($this->isAdminCredentials($email, $password)) {
            $adminPayload = [
                'nom'      => 'Admin',
                'prenom'   => 'UniAffect',
                'password' => Hash::make('admin'),
            ];

            if (Schema::hasColumn('users', 'role')) {
                $adminPayload['role'] = 'admin';
            }

            $user = User::updateOrCreate(
                ['email' => 'admin@gmail.com'],
                $adminPayload
            );

            $token = $user->createToken('auth_token', ['admin'])->plainTextToken;

            return response()->json([
                'message'  => 'Connexion admin réussie.',
                'user'     => $user,
                'role'     => 'admin',
                'is_admin' => true,
                'token'    => $token,
            ]);
        }

        // Connexion standard (étudiant ou autre utilisateur)
        $user = User::where('email', $email)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        $isAdmin = $this->isAdminUser($user);
        $token = $user->createToken('auth_token', $isAdmin ? ['admin'] : ['etudiant'])->plainTextToken;

        return response()->json([
            'message'  => 'Connexion réussie.',
            'user'     => $user,
            'role'     => $isAdmin ? 'admin' : 'etudiant',
            'is_admin' => $isAdmin,
            'token'    => $token,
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
        $user = $request->user();
        $isAdmin = $this->isAdminUser($user);

        return response()->json([
            'user'     => $user,
            'role'     => $isAdmin ? 'admin' : 'etudiant',
            'is_admin' => $isAdmin,
        ]);
    }
}