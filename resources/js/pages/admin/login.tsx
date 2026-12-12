import { Head, Link, useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/shared/logo';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { Callout } from '@/components/ui/callout';
import { store } from '@/actions/App/Http/Controllers/Admin/Auth/LoginController';
import { home } from '@/routes';

/**
 * Masuk ke panel admin (route `admin.login`, `/admin/masuk`), following Admin
 * Mobile · Login.png, the only login reference: no desktop login form is drawn
 * (`Panel Foto.png` is the unconfirmed photo panel), so the composition is the
 * 360 px mobile one, centred and capped at 28 rem on wider screens
 * (provisional). Signs in with email and password (session authentication,
 * generic failure message, throttled by the server). "Lupa kata sandi?" stays
 * unavailable: password resets are done by an administrator with an Artisan
 * command.
 */
export default function Login() {
    const form = useForm({ email: '', password: '', remember: true });
    const hasError = Boolean(form.errors.email);

    return (
        <>
            <Head title="Masuk ke panel admin" />
            <div className="min-h-screen bg-surface-alt">
                <main className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-surface-alt">
                    <div className="relative h-50 shrink-0 overflow-hidden">
                        <img src={samplePhoto} alt="" className="size-full object-cover" />
                        <div aria-hidden="true" className="absolute inset-0 bg-forest-deep/30" />
                        <Logo tone="inverse" className="absolute bottom-4 left-5" />
                    </div>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(store().url, { onFinish: () => form.reset('password') });
                        }}
                        className="flex flex-1 flex-col px-5 pt-6 pb-8"
                        noValidate
                    >
                        <h1 className="text-h2 text-content">Masuk ke panel admin</h1>
                        <p className="mt-1 text-body text-content-muted">Khusus pengelola DikaFarm.</p>
                        {form.errors.email ? (
                            <Callout role="alert" showIcon className="mt-4">{form.errors.email}</Callout>
                        ) : null}
                        <div className="mt-5">
                            <label htmlFor="login-email" className="text-label text-content">Email</label>
                            <Input
                                id="login-email"
                                name="email"
                                type="email"
                                className="mt-2"
                                autoComplete="username"
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                aria-invalid={hasError}
                            />
                            <p className="mt-2 text-caption text-content-muted">Yang didaftarkan pengelola website</p>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="login-password" className="text-label text-content">Kata sandi</label>
                            <Input
                                id="login-password"
                                name="password"
                                type="password"
                                className="mt-2"
                                autoComplete="current-password"
                                value={form.data.password}
                                onChange={(event) => form.setData('password', event.target.value)}
                                aria-invalid={hasError}
                            />
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-3">
                            <label className="relative flex min-h-11 cursor-pointer items-center gap-3 text-body text-content">
                                <input
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(event) => form.setData('remember', event.target.checked)}
                                    className="peer size-6 shrink-0 cursor-pointer appearance-none rounded-thumb border-2 border-line bg-surface checked:border-forest checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                                />
                                <Check aria-hidden="true" className="pointer-events-none absolute left-0 hidden size-6 p-0.5 text-white peer-checked:block" />
                                Ingat saya
                            </label>
                            <span aria-disabled="true" className="flex min-h-11 cursor-not-allowed items-center text-label text-forest opacity-50">Lupa kata sandi?</span>
                        </div>
                        <Button type="submit" className="mt-4 w-full" disabled={form.processing}>Masuk</Button>
                        <Link href={home().url} className="mt-4 flex min-h-11 items-center justify-center rounded-control text-body text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">← Kembali ke website</Link>
                    </form>
                </main>
            </div>
        </>
    );
}
