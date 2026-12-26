import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { SearchSelect } from '@/components/ui/search-select';
import { AdminLayout } from '@/layouts/admin-layout';
import { useAreaSearch } from '@/lib/use-area-search';
import { areas, update } from '@/routes/admin/store/shipping';
import type { Courier, ShippingArea } from '@/types/store';

export default function Shipping({
    isConfigured,
    isEnabled,
    origin,
    couriers,
    courierOptions,
}: {
    /** False until the provider's API key is installed on the server. */
    isConfigured: boolean;
    isEnabled: boolean;
    origin: ShippingArea | null;
    couriers: string[];
    courierOptions: Courier[];
}) {
    const form = useForm({
        delivery_enabled: isEnabled,
        origin_area_id: origin?.value ?? null,
        courier_codes: couriers,
    });
    const search = useAreaSearch((q) => areas({ query: { q } }).url, origin);
    const isReady =
        form.data.origin_area_id !== null && form.data.courier_codes.length > 0;
    const errors = form.errors as Record<string, string | undefined>;

    const save = (event?: FormEvent) => {
        event?.preventDefault();

        // Typed but not picked would silently clear the stored origin.
        if (search.query.trim() !== '' && search.area === null) {
            form.setError('origin_area_id', 'Pilih kecamatan dari daftar.');

            return;
        }

        form.transform((data) => ({
            ...data,
            delivery_enabled: data.delivery_enabled && isReady,
        }));
        form.put(update().url, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Pengaturan pengiriman" />
            <TokoMobileHeader
                active="shipping"
                action={{ label: 'Simpan', onClick: () => save() }}
            />
            <AdminPageHeader
                eyebrow="Toko online"
                title="Pengaturan pengiriman"
                actions={
                    <Button
                        type="submit"
                        form="shipping-form"
                        disabled={form.processing}
                    >
                        Simpan perubahan
                    </Button>
                }
            />
            <form
                id="shipping-form"
                onSubmit={save}
                className="mt-4 flex flex-col gap-4 lg:mt-6"
            >
                {isConfigured ? null : (
                    <Callout tone="warning" showIcon>
                        Kunci API ongkir belum dipasang di server, jadi
                        pencarian alamat dan hitung ongkir belum bisa jalan.
                    </Callout>
                )}
                <AdminCard aria-label="Status pengiriman">
                    <AdminToggleRow
                        id="shipping-enabled"
                        title="Terima pengiriman"
                        description={
                            isReady
                                ? 'Kalau mati, pembeli hanya bisa ambil di kebun.'
                                : 'Isi alamat asal dan pilih minimal satu kurir dulu.'
                        }
                        checked={form.data.delivery_enabled && isReady}
                        disabled={!isReady}
                        onCheckedChange={(checked) =>
                            form.setData('delivery_enabled', checked)
                        }
                    />
                    {errors.delivery_enabled ? (
                        <p role="alert" className="text-caption text-error">
                            {errors.delivery_enabled}
                        </p>
                    ) : null}
                </AdminCard>
                <AdminCard aria-labelledby="shipping-origin-title">
                    <h2
                        id="shipping-origin-title"
                        className="text-h3 text-content"
                    >
                        Alamat asal kebun
                    </h2>
                    <AdminField
                        className="mt-4"
                        id="shipping-origin"
                        label="Cari kecamatan atau kode pos asal"
                        error={errors.origin_area_id}
                    >
                        <SearchSelect
                            id="shipping-origin"
                            query={search.query}
                            options={search.options}
                            value={search.area?.value}
                            emptyText={search.emptyText}
                            onQueryChange={(value) => {
                                search.onQueryChange(value);
                                form.clearErrors('origin_area_id');

                                if (value !== search.area?.label) {
                                    form.setData('origin_area_id', null);
                                }
                            }}
                            onSelect={(picked) => {
                                search.onSelect(picked);
                                form.clearErrors('origin_area_id');
                                form.setData('origin_area_id', picked.value);
                            }}
                            placeholder="Ketik nama kecamatan"
                            disabled={!isConfigured}
                        />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="shipping-couriers-title">
                    <h2
                        id="shipping-couriers-title"
                        className="text-h3 text-content"
                    >
                        Kurir yang diaktifkan
                    </h2>
                    <div className="mt-3 divide-y divide-line">
                        {courierOptions.map((courier) => (
                            <AdminToggleRow
                                key={courier.code}
                                className="py-3"
                                id={`courier-${courier.code}`}
                                title={courier.name}
                                description={courier.services}
                                checked={form.data.courier_codes.includes(
                                    courier.code,
                                )}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'courier_codes',
                                        checked
                                            ? [
                                                  ...form.data.courier_codes,
                                                  courier.code,
                                              ]
                                            : form.data.courier_codes.filter(
                                                  (code) =>
                                                      code !== courier.code,
                                              ),
                                    )
                                }
                            />
                        ))}
                    </div>
                    <p className="mt-2 text-caption text-content-muted">
                        Kurir instan tidak disediakan.
                    </p>
                </AdminCard>
            </form>
        </>
    );
}

Shipping.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
