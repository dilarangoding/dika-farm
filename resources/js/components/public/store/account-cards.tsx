import { router, useForm } from '@inertiajs/react';
import {
    update,
    updatePassword,
} from '@/actions/App/Http/Controllers/Customer/AccountController';
import { destroy } from '@/actions/App/Http/Controllers/Customer/LoginController';
import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { storeLinks } from '@/config/store-links';
import type { Customer } from '@/types/store';

const profileFields = [
    { name: 'name', label: 'Nama lengkap', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
    {
        name: 'phone',
        label: 'Nomor WhatsApp',
        type: 'tel',
        autoComplete: 'tel',
    },
] as const;

export function ProfileCard({
    customer,
}: {
    customer: Pick<Customer, 'name' | 'email' | 'phone'>;
}) {
    const form = useForm({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        current_password: '',
    });
    const emailChanged =
        form.data.email.trim().toLowerCase() !== customer.email;

    return (
        <StoreCard title="Profil">
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put(update().url, {
                        preserveScroll: true,
                        onSuccess: () => form.reset('current_password'),
                    });
                }}
                className="flex flex-col gap-4"
            >
                {profileFields.map((field) => {
                    const id = `account-${field.name}`;
                    const error = form.errors[field.name];

                    return (
                        <FormField
                            key={field.name}
                            id={id}
                            label={field.label}
                            error={error}
                        >
                            <Input
                                id={id}
                                type={field.type}
                                autoComplete={field.autoComplete}
                                value={form.data[field.name]}
                                onChange={(event) =>
                                    form.setData(field.name, event.target.value)
                                }
                                aria-invalid={Boolean(error)}
                                aria-describedby={
                                    error ? `${id}-error` : undefined
                                }
                            />
                        </FormField>
                    );
                })}
                {emailChanged ? (
                    <FormField
                        id="account-profile-password"
                        label="Kata sandi sekarang"
                        helper="Diperlukan untuk mengganti email."
                        error={form.errors.current_password}
                    >
                        <Input
                            id="account-profile-password"
                            type="password"
                            autoComplete="current-password"
                            value={form.data.current_password}
                            onChange={(event) =>
                                form.setData(
                                    'current_password',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(form.errors.current_password)}
                            aria-describedby={
                                form.errors.current_password
                                    ? 'account-profile-password-error'
                                    : undefined
                            }
                        />
                    </FormField>
                ) : null}
                <Button type="submit" disabled={form.processing}>
                    Simpan profil
                </Button>
            </form>
        </StoreCard>
    );
}

const passwordFields = [
    {
        name: 'current_password',
        id: 'account-current-password',
        label: 'Kata sandi sekarang',
        autoComplete: 'current-password',
    },
    {
        name: 'password',
        id: 'account-new-password',
        label: 'Kata sandi baru',
        autoComplete: 'new-password',
        helper: 'Minimal 8 karakter.',
    },
    {
        name: 'password_confirmation',
        id: 'account-new-password-confirmation',
        label: 'Ulangi kata sandi baru',
        autoComplete: 'new-password',
    },
] as const;

export function PasswordCard() {
    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <StoreCard title="Kata sandi">
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put(updatePassword().url, {
                        preserveScroll: true,
                        onSuccess: () => form.reset(),
                    });
                }}
                className="flex flex-col gap-4"
            >
                {passwordFields.map((field) => {
                    const error = form.errors[field.name];

                    return (
                        <FormField
                            key={field.id}
                            id={field.id}
                            label={field.label}
                            helper={
                                'helper' in field ? field.helper : undefined
                            }
                            error={error}
                        >
                            <Input
                                id={field.id}
                                type="password"
                                autoComplete={field.autoComplete}
                                value={form.data[field.name]}
                                onChange={(event) =>
                                    form.setData(field.name, event.target.value)
                                }
                                aria-invalid={Boolean(error)}
                                aria-describedby={
                                    error ? `${field.id}-error` : undefined
                                }
                            />
                        </FormField>
                    );
                })}
                <Button
                    type="submit"
                    variant="outline"
                    disabled={form.processing}
                >
                    Ubah kata sandi
                </Button>
            </form>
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
            <Button
                variant="outline"
                onClick={() => router.post(destroy().url)}
            >
                Keluar
            </Button>
        </StoreCard>
    );
}
