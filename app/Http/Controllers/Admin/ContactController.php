<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderRequest;
use App\Http\Requests\Admin\SaveContactRequest;
use App\Models\Contact;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ContactController extends Controller
{
    public function store(SaveContactRequest $request): RedirectResponse
    {
        Contact::query()->create([
            ...$request->safe()->only(['name', 'role', 'description', 'is_active']),
            'whatsapp_number' => $request->normalizedNumber(),
            'position' => (int) Contact::query()->max('position') + 1,
        ]);

        return back()->with('success', 'Kontak ditambahkan.');
    }

    public function update(SaveContactRequest $request, Contact $contact): RedirectResponse
    {
        $contact->update([
            ...$request->safe()->only(['name', 'role', 'description', 'is_active']),
            'whatsapp_number' => $request->normalizedNumber(),
        ]);

        return back()->with('success', 'Kontak disimpan.');
    }

    public function destroy(Contact $contact): RedirectResponse
    {
        $contact->delete();

        return back()->with('success', 'Kontak dihapus.');
    }

    public function reorder(ReorderRequest $request): RedirectResponse
    {
        $ids = $request->ids();

        DB::transaction(function () use ($ids): void {
            foreach ($ids as $index => $id) {
                Contact::query()->whereKey($id)->update(['position' => $index + 1]);
            }
        });

        return back();
    }
}
