<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateBusinessSettingsRequest;
use App\Models\BusinessSettings;
use App\Models\Contact;
use App\Support\PhoneNumber;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContactSettingsController extends Controller
{
    public function show(): Response
    {
        $settings = BusinessSettings::current();

        return Inertia::render('admin/contact-settings', [
            'settings' => $settings->only([
                'tagline', 'description', 'location_name', 'address', 'hours_text', 'directions_url',
                'instagram_handle', 'tiktok_handle', 'copyright', 'opening_message_template',
                'order_message_template', 'order_min_quantity', 'order_max_quantity', 'order_quantity_step',
            ]),
            'contacts' => Contact::query()->orderBy('position')->orderBy('id')->get()->map(fn (Contact $contact) => [
                'id' => $contact->id,
                'name' => $contact->name,
                'role' => $contact->role,
                'description' => $contact->description,
                'whatsapp' => $contact->whatsapp_number,
                'display' => PhoneNumber::display($contact->whatsapp_number),
                'isActive' => $contact->is_active,
            ])->all(),
        ]);
    }

    public function update(UpdateBusinessSettingsRequest $request): RedirectResponse
    {
        $settings = BusinessSettings::current();
        $settings->fill($request->validated());
        $settings->updated_by = $request->user('web')->id;
        $settings->save();

        return back()->with('success', 'Pengaturan disimpan.');
    }
}
