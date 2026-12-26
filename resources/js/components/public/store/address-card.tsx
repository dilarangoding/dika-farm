import { useForm } from '@inertiajs/react';
import { updateAddress } from '@/actions/App/Http/Controllers/Customer/AccountController';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SearchSelect } from '@/components/ui/search-select';
import { Textarea } from '@/components/ui/textarea';
import { useAreaSearch } from '@/lib/use-area-search';
import { areas } from '@/routes/customer';
import type { ShippingArea } from '@/types/store';

export function AddressCard({
    address,
    area,
    canSearch,
}: {
    address: string;
    area: ShippingArea | null;
    /** False while delivery is switched off. */
    canSearch: boolean;
}) {
    const form = useForm({ address, area_id: area?.value ?? null });
    const search = useAreaSearch((q) => areas({ query: { q } }).url, area);

    return (
        <StoreCard title="Alamat pengiriman">
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();

                    // Typed but not picked would silently clear the stored district.
                    if (search.query.trim() !== '' && search.area === null) {
                        form.setError(
                            'area_id',
                            'Pilih kecamatan dari daftar.',
                        );

                        return;
                    }

                    form.put(updateAddress().url, { preserveScroll: true });
                }}
                className="flex flex-col gap-4"
            >
                <FormField
                    id="account-address"
                    label="Alamat lengkap"
                    error={form.errors.address}
                >
                    <Textarea
                        id="account-address"
                        rows={3}
                        maxLength={500}
                        autoComplete="street-address"
                        value={form.data.address}
                        onChange={(event) =>
                            form.setData('address', event.target.value)
                        }
                        aria-invalid={Boolean(form.errors.address)}
                        aria-describedby={
                            form.errors.address
                                ? 'account-address-error'
                                : undefined
                        }
                    />
                </FormField>
                <FormField
                    id="account-area"
                    label="Cari kecamatan atau kode pos"
                    helper={
                        canSearch
                            ? 'Hanya alamat di Pulau Jawa.'
                            : 'Belum bisa dipakai. Aktif setelah pengiriman dibuka.'
                    }
                    error={form.errors.area_id}
                >
                    <SearchSelect
                        id="account-area"
                        query={search.query}
                        options={search.options}
                        value={search.area?.value}
                        emptyText={search.emptyText}
                        onQueryChange={(value) => {
                            search.onQueryChange(value);
                            form.clearErrors('area_id');

                            if (value !== search.area?.label) {
                                form.setData('area_id', null);
                            }
                        }}
                        onSelect={(picked) => {
                            search.onSelect(picked);
                            form.clearErrors('area_id');
                            form.setData('area_id', picked.value);
                        }}
                        placeholder="Ketik nama kecamatan"
                        disabled={!canSearch}
                    />
                </FormField>
                <Button type="submit" disabled={form.processing}>
                    Simpan alamat
                </Button>
            </form>
        </StoreCard>
    );
}
