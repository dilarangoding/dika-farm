import { useState } from 'react';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SearchSelect } from '@/components/ui/search-select';
import { Textarea } from '@/components/ui/textarea';
import type { Customer, ShippingArea } from '@/types/store';

export function AddressCard({
    customer,
    areas,
}: {
    customer: Customer;
    areas: readonly ShippingArea[];
}) {
    const initial = areas.find((area) => area.value === customer.areaId);
    const [areaId, setAreaId] = useState(initial?.value);
    const [query, setQuery] = useState(initial?.label ?? '');
    const selected = areas.find((area) => area.value === areaId);
    const needle =
        query === selected?.label
            ? ''
            : query.trim().toLocaleLowerCase('id-ID');

    return (
        <StoreCard title="Alamat pengiriman">
            <FormField id="account-address" label="Alamat lengkap">
                <Textarea
                    id="account-address"
                    rows={3}
                    autoComplete="street-address"
                    defaultValue={customer.address}
                />
            </FormField>
            <FormField
                id="account-area"
                label="Cari kecamatan atau kode pos"
                helper="Hanya alamat di Pulau Jawa."
            >
                <SearchSelect
                    id="account-area"
                    query={query}
                    onQueryChange={setQuery}
                    options={areas.filter((area) =>
                        area.label.toLocaleLowerCase('id-ID').includes(needle),
                    )}
                    value={areaId}
                    onSelect={(area) => {
                        setAreaId(area.value);
                        setQuery(area.label);
                    }}
                    placeholder="Ketik nama kecamatan"
                />
            </FormField>
            <Button disabled>Simpan alamat</Button>
        </StoreCard>
    );
}
