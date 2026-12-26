import { useForm } from '@inertiajs/react';
import { store } from '@/actions/App/Http/Controllers/Customer/RegisterController';
import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { storeLinks } from '@/config/store-links';

const fields = [
    {
        name: 'name',
        label: 'Nama lengkap',
        type: 'text',
        autoComplete: 'name',
        placeholder: 'Contoh: Budi Santoso',
    },
    {
        name: 'email',
        label: 'Email',
        type: 'email',
        autoComplete: 'email',
        placeholder: 'nama@email.com',
    },
    {
        name: 'phone',
        label: 'Nomor WhatsApp',
        type: 'tel',
        autoComplete: 'tel',
        placeholder: '0812 3456 7890',
        helper: 'Dipakai admin untuk menghubungi soal pesanan.',
    },
    {
        name: 'password',
        label: 'Kata sandi',
        type: 'password',
        autoComplete: 'new-password',
        helper: 'Minimal 8 karakter.',
    },
    {
        name: 'password_confirmation',
        label: 'Ulangi kata sandi',
        type: 'password',
        autoComplete: 'new-password',
    },
] as const;

export function RegisterForm() {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <StoreCard>
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(store().url, {
                        preserveScroll: true,
                        onError: () =>
                            form.reset('password', 'password_confirmation'),
                    });
                }}
                className="flex flex-col gap-4"
            >
                {fields.map((field) => {
                    const id = `register-${field.name.replaceAll('_', '-')}`;
                    const error = form.errors[field.name];
                    const helper = 'helper' in field ? field.helper : undefined;

                    return (
                        <FormField
                            key={field.name}
                            id={id}
                            label={field.label}
                            helper={helper}
                            error={error}
                        >
                            <Input
                                id={id}
                                name={field.name}
                                type={field.type}
                                autoComplete={field.autoComplete}
                                placeholder={
                                    'placeholder' in field
                                        ? field.placeholder
                                        : undefined
                                }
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
                <Button type="submit" disabled={form.processing}>
                    Daftar
                </Button>
            </form>
            <p className="flex items-center justify-center gap-2 text-caption text-content-muted">
                Sudah punya akun?
                <LinkAction
                    href={storeLinks.login}
                    variant="link"
                    className="h-11 text-caption"
                >
                    Masuk
                </LinkAction>
            </p>
        </StoreCard>
    );
}
