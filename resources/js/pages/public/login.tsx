import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { LoginForm } from '@/components/public/store/login-form';
import { PageIntro } from '@/components/public/store/page-intro';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { useSampleState } from '@/mocks/use-sample-state';
import { home } from '@/routes';

export default function Login() {
    const site = useSite();
    const failed = useSampleState() === 'gagal';

    return (
        <>
            <Head title="Masuk" />
            <PageIntro
                breadcrumb={[
                    { label: 'Beranda', href: home().url },
                    { label: 'Masuk' },
                ]}
                title="Masuk"
            />
            <div className="layout-container pt-6 pb-10">
                <div className="mx-auto flex max-w-160 flex-col gap-4">
                    <LoginForm
                        error={
                            failed
                                ? 'Email atau kata sandi tidak cocok.'
                                : undefined
                        }
                        whatsAppPhone={primaryWhatsAppPhone(site)}
                    />
                </div>
            </div>
        </>
    );
}

Login.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
