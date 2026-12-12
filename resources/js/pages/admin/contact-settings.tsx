import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    ContactSettingsForm,
    useContactSettingsForm,
} from '@/components/admin/contact/contact-settings-form';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';
import type { AdminBusinessSettings, AdminContact } from '@/types/domain';

/**
 * Pengaturan kontak (route `admin.contactSettings`, `/admin/pengaturan-kontak`),
 * following Admin · Konten · Pengaturan Kontak.png. Business information,
 * message templates and the public order quantity rules save with the page
 * button; the WhatsApp contacts are managed (add, edit, activate, reorder,
 * delete) in their own card.
 */
export default function ContactSettings({
    settings,
    contacts,
}: {
    settings: AdminBusinessSettings;
    contacts: AdminContact[];
}) {
    const form = useContactSettingsForm(settings);

    return (
        <>
            <Head title="Pengaturan kontak" />
            <KontenMobileHeader active="contact" />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Pengaturan kontak"
                description="Dipakai di tombol WhatsApp, footer, dan halaman Lokasi & Kontak."
                actions={
                    <Button
                        type="submit"
                        form="contact-settings-form"
                        disabled={form.processing}
                    >
                        Simpan perubahan
                    </Button>
                }
            />
            <ContactSettingsForm form={form} contacts={contacts} />
        </>
    );
}

ContactSettings.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
