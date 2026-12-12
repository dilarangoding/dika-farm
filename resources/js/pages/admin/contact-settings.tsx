import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ContactSettingsForm } from '@/components/admin/contact/contact-settings-form';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';

/**
 * Pengaturan kontak (route `admin.contactSettings`, `/admin/pengaturan-kontak`,
 * local development preview only), following Admin · Konten · Pengaturan
 * Kontak.png. "Simpan perubahan" is disabled: nothing is saved and the public
 * site configuration is not touched.
 */
export default function ContactSettings() {
    return (
        <>
            <Head title="Pengaturan kontak" />
            <KontenMobileHeader active="contact" />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Pengaturan kontak"
                description="Dipakai di tombol WhatsApp, footer, dan halaman Lokasi & Kontak."
                actions={<Button disabled className="disabled:opacity-80">Simpan perubahan</Button>}
            />
            <ContactSettingsForm />
        </>
    );
}

ContactSettings.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
