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
