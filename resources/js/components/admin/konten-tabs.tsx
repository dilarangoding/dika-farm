import { AdminMobileModuleHeader } from '@/components/admin/admin-mobile-header';
import type { AdminMobileAction } from '@/components/admin/admin-mobile-header';
import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { articles, catalog, contactSettings, gallery } from '@/routes/admin';

export type KontenPage = 'catalog' | 'articles' | 'gallery' | 'contact';

function KontenTabs({ active }: { active: KontenPage }) {
    return (
        <AdminTabNav
            label="Konten website"
            items={[
                {
                    label: 'Katalog',
                    href: catalog().url,
                    active: active === 'catalog',
                },
                {
                    label: 'Artikel',
                    href: articles().url,
                    active: active === 'articles',
                },
                {
                    label: 'Galeri',
                    href: gallery().url,
                    active: active === 'gallery',
                },
                {
                    label: 'Kontak',
                    href: contactSettings().url,
                    active: active === 'contact',
                },
            ]}
        />
    );
}

export function KontenMobileHeader({
    active,
    action,
}: {
    active: KontenPage;
    action?: AdminMobileAction;
}) {
    return (
        <AdminMobileModuleHeader
            title="Konten website"
            action={action}
            tabs={<KontenTabs active={active} />}
        />
    );
}
