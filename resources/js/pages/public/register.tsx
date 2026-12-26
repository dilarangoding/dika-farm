import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageIntro } from '@/components/public/store/page-intro';
import { RegisterForm } from '@/components/public/store/register-form';
import { PublicLayout } from '@/layouts/public-layout';
import { home } from '@/routes';

export default function Register() {
    return (
        <>
            <Head title="Buat akun" />
            <PageIntro
                breadcrumb={[
                    { label: 'Beranda', href: home().url },
                    { label: 'Daftar' },
                ]}
                title="Buat akun"
                description="Untuk memesan dan melihat status pesanan."
            />
            <div className="layout-container pt-6 pb-10">
                <div className="mx-auto max-w-160">
                    <RegisterForm />
                </div>
            </div>
        </>
    );
}

Register.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
