<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    // GET /api/document
    public function show(Request $request)
    {
        return response()->json(['data' => $request->user()->document]);
    }

    // POST /api/document
    public function store(Request $request)
    {
        $user     = $request->user();
        $niveau   = $request->input('niveau', 'bac');
        $document = $user->document ?? new Document(['user_id' => $user->id]);
        $required = Document::requiredFor($niveau);

        // Validation
        $rules = ['niveau' => 'required|in:bac,deug,licence,master'];

        foreach (Document::FILE_FIELDS as $field) {
            $mimes      = $field === 'photo' ? 'jpg,jpeg,png' : 'pdf,jpg,jpeg,png';
            $isRequired = in_array($field, $required) && !$document->{$field};

            $rules[$field] = [
                $isRequired ? 'required' : 'nullable',
                'file',
                "mimes:$mimes",
                'max:5120',
            ];
        }

        $request->validate($rules, [
            '*.required' => 'Ce document est obligatoire.',
            '*.mimes'    => 'Format accepté : PDF, JPG ou PNG.',
            '*.max'      => 'Le fichier ne doit pas dépasser 5 Mo.',
        ]);

        // Enregistrement
        $document->niveau = $niveau;

        foreach (Document::FILE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                if ($document->{$field}) {
                    Storage::disk('local')->delete($document->{$field});
                }

                $document->{$field} = $request->file($field)
                    ->store("documents/{$user->id}", 'local');
            }
        }

        $document->save();

        return response()->json([
            'message' => 'Documents enregistrés avec succès',
            'data'    => $document,
        ]);
    }

    // GET /api/document/file/{field}
    public function file(Request $request, string $field)
    {
        abort_unless(in_array($field, Document::FILE_FIELDS), 404);

        $path = $request->user()->document?->{$field};
        abort_unless($path && Storage::disk('local')->exists($path), 404, 'Fichier introuvable');

        return Storage::disk('local')->response($path);
    }

    // DELETE /api/document/file/{field}
    public function destroyFile(Request $request, string $field)
    {
        abort_unless(in_array($field, Document::FILE_FIELDS), 404);

        $document = $request->user()->document;
        abort_unless($document && $document->{$field}, 404, 'Fichier introuvable');

        Storage::disk('local')->delete($document->{$field});
        $document->update([$field => null]);

        return response()->json(['message' => 'Fichier supprimé']);
    }
}