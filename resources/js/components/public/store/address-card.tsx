import { useForm } from '@inertiajs/react';
import { updateAddress } from '@/actions/App/Http/Controllers/Customer/AccountController';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SearchSelect } from '@/components/ui/search-select';
import { Textarea } from '@/components/ui/textarea';

export function AddressCard({ address }: { address: string }) {
    const form = useForm({ address });

    return (
        <StoreCard title="Alamat pengiriman">
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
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
                {/* The area search arrives with the shipping work; until then it stays unavailable. */}
                <FormField
                    id="account-area"
                    label="Cari kecamatan atau kode pos"
                    helper="Belum bisa dipakai. Aktif setelah fitur pengiriman dibuat."
                >
                    <SearchSelect
                        id="account-area"
                        query=""
                        onQueryChange={() => {}}
                        options={[]}
                        onSelect={() => {}}
                        placeholder="Ketik nama kecamatan"
                        disabled
                    />
                </FormField>
                <Button type="submit" disabled={form.processing}>
                    Simpan alamat
                </Button>
            </form>
        </StoreCard>
    );
}
