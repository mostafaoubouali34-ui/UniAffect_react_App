<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Filiere extends Model
{
    protected $fillable = [
        'nom',
        'cycle',
        'description',
        'inscription_ouverte',
    ];

    protected $casts = [
        'inscription_ouverte' => 'boolean',
    ];
}