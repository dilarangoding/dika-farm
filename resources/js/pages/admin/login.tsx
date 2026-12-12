import { Head, Link, useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/shared/logo';
import loginPhoto from '../../../images/hero.jpg';
import { Callout } from '@/components/ui/callout';
import { store } from '@/actions/App/Http/Controllers/Admin/Auth/LoginController';
import { home } from '@/routes';

/** Login presentation follows the approved desktop and mobile references. */
export default function Login() {
    const form = useForm({ email: '', password: '', remember: true });
    const hasEmailError = Boolean(form.errors.email);
    const hasPasswordError = Boolean(form.errors.password);

    return (
        <>
            <Head title="Masuk ke panel admin" />
            <main className="min-h-screen bg-surface-alt lg:grid lg:grid-cols-9">
                <div className="relative h-50 overflow-hidden lg:col-span-4 lg:h-auto lg:min-h-screen">
                    <img
                        src={loginPhoto}
                        alt=""
                        className="absolute inset-0 size-full object-cover"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-b from-forest-deep/20 to-forest-deep/80"
                    />
                    <Logo
                        tone="inverse"
                        className="absolute bottom-5 left-5 lg:top-12 lg:bottom-auto lg:left-12 lg:[&_img]:size-11 lg:[&_span]:text-h3"
                    />
                    <div className="absolute inset-x-12 bottom-12 hidden text-white lg:block">
                        <p className="text-h1">
                            Catatan kebun rapi,
                            <br />
                            laba jelas setiap bulan.
                        </p>
                        <p className="mt-4 text-body-lg text-light-leaf">
                            Kelola katalog, artikel, dan pembukuan kebun dari
                            satu tempat.
                        </p>
                    </div>
                </div>
                <div className="flex items-center justify-center px-5 pt-6 pb-8 md:px-8 lg:col-span-5 lg:p-12">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(store().url, {
                                onFinish: () => form.reset('password'),
                            });
                        }}
                        className="flex w-full max-w-md flex-col lg:max-w-100"
                        noValidate
                    >
                        <h1 className="text-section-mobile text-content lg:text-h1">
                            Masuk ke panel admin
                        </h1>
                        <p className="mt-1 text-caption text-content-muted lg:mt-3 lg:text-body">
                            Khusus pengelola DikaFarm.
                            <span className="hidden lg:inline">
                                {' '}
                                Pembeli tidak perlu akun.
                            </span>
                        </p>
                        {form.errors.email ? (
                            <Callout
                                id="login-email-error"
                                role="alert"
                                showIcon
                                className="mt-4"
                            >
                                {form.errors.email}
                            </Callout>
                        ) : null}
                        <div className="mt-4 lg:mt-6">
                            <label
                                htmlFor="login-email"
                                className="block text-caption font-semibold text-content lg:text-label"
                            >
                                Email
                            </label>
                            <Input
                                id="login-email"
                                name="email"
                                type="email"
                                className="mt-2 text-caption lg:text-body"
                                autoComplete="username"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                aria-invalid={hasEmailError}
                                aria-describedby={
                                    hasEmailError
                                        ? 'login-email-error login-email-help'
                                        : 'login-email-help'
                                }
                            />
                            <p
                                id="login-email-help"
                                className="mt-2 text-caption text-content-muted"
                            >
                                Yang didaftarkan pengelola website
                            </p>
                        </div>
                        <div className="mt-4">
                            <label
                                htmlFor="login-password"
                                className="block text-caption font-semibold text-content lg:text-label"
                            >
                                Kata sandi
                            </label>
                            <Input
                                id="login-password"
                                name="password"
                                type="password"
                                className="mt-2 text-caption lg:text-body"
                                autoComplete="current-password"
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData('password', event.target.value)
                                }
                                aria-invalid={hasPasswordError}
                                aria-describedby="login-password-help"
                            />
                            <p
                                id="login-password-help"
                                role={hasPasswordError ? 'alert' : undefined}
                                className={
                                    hasPasswordError
                                        ? 'mt-2 text-caption text-error'
                                        : 'mt-2 text-caption text-content-muted'
                                }
                            >
                                {form.errors.password ?? 'Minimal 8 karakter'}
                            </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-3">
                            <label className="relative flex min-h-11 cursor-pointer items-center gap-2 text-caption text-content lg:text-body">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={form.data.remember}
                                    onChange={(event) =>
                                        form.setData(
                                            'remember',
                                            event.target.checked,
                                        )
                                    }
                                    className="peer size-6 shrink-0 cursor-pointer appearance-none rounded-thumb border-2 border-line bg-surface checked:border-forest checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                                />
                                <Check
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-0 hidden size-6 p-0.5 text-white peer-checked:block"
                                />
                                <span>
                                    Ingat saya
                                    <span className="hidden lg:inline">
                                        {' '}
                                        di perangkat ini
                                    </span>
                                </span>
                            </label>
                            <span
                                aria-disabled="true"
                                title="Hubungi administrator untuk mengatur ulang kata sandi."
                                className="flex min-h-11 cursor-not-allowed items-center text-caption font-semibold text-forest lg:text-label"
                            >
                                Lupa kata sandi?
                            </span>
                        </div>
                        <Button
                            type="submit"
                            className="mt-2 w-full text-caption lg:text-label"
                            disabled={form.processing}
                        >
                            {form.processing ? 'Memproses…' : 'Masuk'}
                        </Button>
                        <Link
                            href={home().url}
                            className="mt-4 flex min-h-11 items-center justify-center rounded-control text-caption font-semibold text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest lg:text-label"
                        >
                            <span>
                                ← Kembali ke website
                                <span className="hidden lg:inline">
                                    {' '}
                                    DikaFarm
                                </span>
                            </span>
                        </Link>
                    </form>
                </div>
            </main>
        </>
    );
}
