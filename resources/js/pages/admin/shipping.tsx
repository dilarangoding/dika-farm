import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { Button } from '@/components/ui/button';
import { SearchSelect } from '@/components/ui/search-select';
import { AdminLayout } from '@/layouts/admin-layout';
import { sampleCouriers } from '@/mocks/admin-store';
import { sampleAreas } from '@/mocks/store';
import { useSampleState } from '@/mocks/use-sample-state';

export default function Shipping() {
    const isIncomplete = useSampleState() === 'belum-lengkap';
    const initialArea = isIncomplete
        ? undefined
        : sampleAreas.find((area) => area.value === 'sample-cilongok');
    const [areaId, setAreaId] = useState(initialArea?.value);
    const [query, setQuery] = useState(initialArea?.label ?? '');
    const [couriers, setCouriers] = useState<string[]>(
        isIncomplete ? [] : ['jne', 'sicepat'],
    );
    const [enabled, setEnabled] = useState(!isIncomplete);
    const isReady = areaId !== undefined && couriers.length > 0;
    const selected = sampleAreas.find((area) => area.value === areaId);
    const needle =
        query === selected?.label
            ? ''
            : query.trim().toLocaleLowerCase('id-ID');

    return (
        <>
            <Head title="Pengaturan pengiriman" />
            <TokoMobileHeader active="shipping" action={{ label: 'Simpan' }} />
            <AdminPageHeader
                eyebrow="Toko online"
                title="Pengaturan pengiriman"
                actions={<Button disabled>Simpan perubahan</Button>}
            />
            <div className="mt-4 flex flex-col gap-4 lg:mt-6">
                <AdminCard aria-label="Status pengiriman">
                    <AdminToggleRow
                        id="shipping-enabled"
                        title="Terima pengiriman"
                        description={
                            isReady
                                ? 'Kalau mati, pembeli hanya bisa ambil di kebun.'
                                : 'Isi alamat asal dan pilih minimal satu kurir dulu.'
                        }
                        checked={enabled && isReady}
                        disabled={!isReady}
                        onCheckedChange={setEnabled}
                    />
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
                    >
                        <SearchSelect
                            id="shipping-origin"
                            query={query}
                            onQueryChange={(value) => {
                                setQuery(value);

                                if (value !== selected?.label) {
                                    setAreaId(undefined);
                                }
                            }}
                            options={sampleAreas.filter((area) =>
                                area.label
                                    .toLocaleLowerCase('id-ID')
                                    .includes(needle),
                            )}
                            value={areaId}
                            onSelect={(area) => {
                                setAreaId(area.value);
                                setQuery(area.label);
                            }}
                            placeholder="Ketik nama kecamatan"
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
                        {sampleCouriers.map((courier) => (
                            <AdminToggleRow
                                key={courier.code}
                                className="py-3"
                                id={`courier-${courier.code}`}
                                title={courier.name}
                                description={courier.services}
                                checked={couriers.includes(courier.code)}
                                onCheckedChange={(checked) =>
                                    setCouriers((current) =>
                                        checked
                                            ? [...current, courier.code]
                                            : current.filter(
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
            </div>
        </>
    );
}

Shipping.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
