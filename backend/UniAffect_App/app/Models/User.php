<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    // HasApiTokens : donne à User la capacité de créer des tokens (Sanctum)
    use HasApiTokens;

    // $fillable : liste des colonnes qu'on a le droit de remplir
    // avec User::create([...]). C'est une protection de sécurité.
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'role',
    ];

    // $hidden : colonnes qu'on ne renvoie JAMAIS à React
    // (sinon le mot de passe chiffré serait visible dans la réponse)
    protected $hidden = [
        'password',
    ];

    // Vérifie si l'utilisateur possède les droits administrateur
    public function isAdmin(): bool
    {
        return strtolower((string) $this->email) === 'admin@gmail.com'
            || ($this->role ?? null) === 'admin';
    }
    public function document()
    {
        return $this->hasOne(Document::class);
    }

}

