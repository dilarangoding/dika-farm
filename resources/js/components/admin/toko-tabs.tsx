import { AdminMobileModuleHeader } from '@/components/admin/admin-mobile-header';
import type { AdminMobileAction } from '@/components/admin/admin-mobile-header';
import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { index as onlineOrders } from '@/routes/admin/orders';
import { customers, shipping, stock } from '@/routes/admin/store';

type TokoPage = 'orders' | 'stock' | 'customers' | 'shipping';

/** Mobile header of the Toko section. */
export function TokoMobileHeader({
    active,
    action,
}: {
    active: TokoPage;
    action?: AdminMobileAction;
}) {
    const items = [
        { page: 'orders', label: 'Pesanan', href: onlineOrders().url },
        { page: 'stock', label: 'Stok', href: stock().url },
        { page: 'customers', label: 'Pelanggan', href: customers().url },
        { page: 'shipping', label: 'Kirim', href: shipping().url },
    ] as const;

    return (
        <AdminMobileModuleHeader
            title="Toko"
            action={action}
            tabs={
                <AdminTabNav
                    label="Toko online"
                    items={items.map((item) => ({
                        label: item.label,
                        href: item.href,
                        active: item.page === active,
                    }))}
                />
            }
        />
    );
}
