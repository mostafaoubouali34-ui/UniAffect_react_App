<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Document extends Model
{
    public const FILE_FIELDS = [
        'photo', 'cin', 'bac', 'releve_bac',
        'deug', 'releve_deug_1_2', 'releve_deug_3_4',
        'licence', 'releve_licence',
        'master', 'releve_master', 'cv', 'lettre',
    ];

    public const REQUIRED = [
        'bac'     => ['photo', 'cin', 'bac', 'releve_bac'],
        'deug'    => ['deug', 'releve_deug_1_2', 'releve_deug_3_4'],
        'licence' => ['licence', 'releve_licence'],
        'master'  => ['master', 'releve_master', 'cv', 'lettre'],
    ];

    protected $fillable = ['user_id', 'niveau', ...self::FILE_FIELDS];

    // Documents obligatoires pour un niveau (cumulatifs)
    public static function requiredFor(string $niveau): array
    {
        $fields = [];

        foreach (['bac', 'deug', 'licence', 'master'] as $level) {
            $fields = array_merge($fields, self::REQUIRED[$level]);
            if ($level === $niveau) break;
        }

        return $fields;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}