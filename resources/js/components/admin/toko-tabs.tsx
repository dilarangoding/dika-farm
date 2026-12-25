import { AdminMobileModuleHeader } from '@/components/admin/admin-mobile-header';
import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { index as onlineOrders } from '@/routes/admin/orders';

type TokoPage = 'orders';

/** Mobile header of the Toko section. Tabs without `href` are not built yet. */
export function TokoMobileHeader({ active }: { active: TokoPage }) {
    return (
        <AdminMobileModuleHeader
            title="Toko"
            tabs={
                <AdminTabNav
                    label="Toko online"
                    items={[
                        {
                            label: 'Pesanan',
                            href: onlineOrders().url,
                            active: active === 'orders',
                        },
                        { label: 'Stok' },
                        { label: 'Pelanggan' },
                        { label: 'Kirim' },
                    ]}
                />
            }
        />
    );
}
