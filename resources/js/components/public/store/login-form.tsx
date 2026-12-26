import { useForm } from '@inertiajs/react';
import { store } from '@/actions/App/Http/Controllers/Customer/LoginController';
import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { storeLinks } from '@/config/store-links';

export function LoginForm({ whatsAppPhone }: { whatsAppPhone?: string }) {
    const form = useForm({ email: '', password: '', remember: false });
    // Wrong credentials and the attempt limit are both reported on the email.
    const error = form.errors.email;

    return (
        <>
            {error ? (
                <Callout id="login-error" tone="warning" role="alert">
                    {error}
                </Callout>
            ) : null}
            <StoreCard>
                <form
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(store().url, {
                            preserveScroll: true,
                            onFinish: () => form.reset('password'),
                        });
                    }}
                    className="flex flex-col gap-4"
                >
                    <FormField id="login-email" label="Email">
                        <Input
                            id="login-email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            placeholder="nama@email.com"
                            value={form.data.email}
                            onChange={(event) =>
                                form.setData('email', event.target.value)
                            }
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? 'login-error' : undefined}
                        />
                    </FormField>
                    <FormField
                        id="login-password"
                        label="Kata sandi"
                        error={form.errors.password}
                    >
                        <Input
                            id="login-password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            value={form.data.password}
                            onChange={(event) =>
                                form.setData('password', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.password)}
                            aria-describedby={
                                form.errors.password
                                    ? 'login-password-error'
                                    : undefined
                            }
                        />
                    </FormField>
                    <div className="flex min-h-11 items-center justify-between gap-4">
                        <div>
                            <label
                                htmlFor="login-remember"
                                className="block text-label text-content"
                            >
                                Ingat saya
                            </label>
                            <p className="text-caption text-content-muted">
                                Tetap masuk di perangkat ini
                            </p>
                        </div>
                        <Switch
                            id="login-remember"
                            name="remember"
                            checked={form.data.remember}
                            onChange={(event) =>
                                form.setData('remember', event.target.checked)
                            }
                        />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Masuk
                    </Button>
                </form>
                <p className="flex items-center justify-center gap-2 text-caption text-content-muted">
                    Belum punya akun?
                    <LinkAction
                        href={storeLinks.register}
                        variant="link"
                        className="h-11 text-caption"
                    >
                        Daftar
                    </LinkAction>
                </p>
                <p className="flex flex-wrap items-center justify-center gap-x-2 text-caption text-content-muted">
                    Lupa kata sandi?
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message="Halo DikaFarm, saya lupa kata sandi akun saya."
                        variant="link"
                        icon={false}
                        className="h-11 text-caption"
                    >
                        Hubungi kami lewat WhatsApp
                    </WhatsAppButton>
                </p>
            </StoreCard>
        </>
    );
}
