import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { storeLinks } from '@/config/store-links';
import type { Customer } from '@/types/store';

export function ProfileCard({ customer }: { customer: Customer }) {
    return (
        <StoreCard title="Profil">
            <FormField id="account-name" label="Nama lengkap">
                <Input
                    id="account-name"
                    autoComplete="name"
                    defaultValue={customer.name}
                />
            </FormField>
            <FormField id="account-email" label="Email">
                <Input
                    id="account-email"
                    type="email"
                    autoComplete="email"
                    defaultValue={customer.email}
                />
            </FormField>
            <FormField id="account-phone" label="Nomor WhatsApp">
                <Input
                    id="account-phone"
                    type="tel"
                    autoComplete="tel"
                    defaultValue={customer.phone}
                />
            </FormField>
            <Button disabled>Simpan profil</Button>
        </StoreCard>
    );
}

const passwordFields = [
    {
        id: 'account-current-password',
        label: 'Kata sandi sekarang',
        autoComplete: 'current-password',
    },
    {
        id: 'account-new-password',
        label: 'Kata sandi baru',
        autoComplete: 'new-password',
    },
    {
        id: 'account-new-password-confirmation',
        label: 'Ulangi kata sandi baru',
        autoComplete: 'new-password',
    },
] as const;

export function PasswordCard() {
    return (
        <StoreCard title="Kata sandi">
            {passwordFields.map((field) => (
                <FormField key={field.id} id={field.id} label={field.label}>
                    <Input
                        id={field.id}
                        type="password"
                        autoComplete={field.autoComplete}
                    />
                </FormField>
            ))}
            <Button variant="outline" disabled>
                Ubah kata sandi
            </Button>
        </StoreCard>
    );
}

export function AccountMenuCard() {
    return (
        <StoreCard>
            <nav aria-label="Menu akun" className="flex flex-col">
                <LinkAction
                    href={storeLinks.orders}
                    variant="link"
                    className="justify-start rounded-none border-b border-line"
                >
                    Pesanan saya
                </LinkAction>
                <LinkAction
                    href={storeLinks.cart}
                    variant="link"
                    className="justify-start"
                >
                    Keranjang
                </LinkAction>
            </nav>
            <Button variant="outline" disabled>
                Keluar
            </Button>
        </StoreCard>
    );
}
