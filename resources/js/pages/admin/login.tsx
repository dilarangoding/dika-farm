import { Head, Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/shared/logo';
import { samplePhoto } from '@/components/public/sample-products';
import { home } from '@/routes';

/**
 * Masuk ke panel admin (route `admin.login`, `/admin/masuk`, local development
 * preview only), following Admin Mobile · Login.png, the only login reference:
 * no desktop login form is drawn (`Panel Foto.png` is the unconfirmed photo
 * panel), so the composition is the 360 px mobile one, centred and capped at
 * 28 rem on wider screens (provisional).
 *
 * PRESENTATION ONLY. There is no authentication: the form never submits
 * (default prevented, no `name` attributes, no request), nothing is stored,
 * "Masuk" is disabled and "Lupa kata sandi?" is shown unavailable. The fields
 * are uncontrolled so no credential ever enters React state. The route sits in
 * the same local-only, request-time-protected group as the other admin
 * previews; it is not an authentication endpoint.
 */
export default function Login() {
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
                    <form onSubmit={(event) => event.preventDefault()} className="flex flex-1 flex-col px-5 pt-6 pb-8" noValidate>
                        <h1 className="text-h2 text-content">Masuk ke panel admin</h1>
                        <p className="mt-1 text-body text-content-muted">Khusus pengelola DikaFarm.</p>
                        <div className="mt-5">
                            <label htmlFor="login-username" className="text-label text-content">Email atau nama pengguna</label>
                            <Input id="login-username" className="mt-2" autoComplete="username" />
                            <p className="mt-2 text-caption text-content-muted">Yang didaftarkan pengelola website</p>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="login-password" className="text-label text-content">Kata sandi</label>
                            <Input id="login-password" type="password" className="mt-2" autoComplete="current-password" />
                            <p className="mt-2 text-caption text-content-muted">Minimal 8 karakter</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-3">
                            <label className="relative flex min-h-11 cursor-pointer items-center gap-3 text-body text-content">
                                <input type="checkbox" defaultChecked className="peer size-6 shrink-0 cursor-pointer appearance-none rounded-thumb border-2 border-line bg-surface checked:border-forest checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                                <Check aria-hidden="true" className="pointer-events-none absolute left-0 hidden size-6 p-0.5 text-white peer-checked:block" />
                                Ingat saya
                            </label>
                            <span aria-disabled="true" className="flex min-h-11 cursor-not-allowed items-center text-label text-forest opacity-50">Lupa kata sandi?</span>
                        </div>
                        <Button type="submit" className="mt-4 w-full" disabled>Masuk</Button>
                        <Link href={home().url} className="mt-4 flex min-h-11 items-center justify-center rounded-control text-body text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">← Kembali ke website</Link>
                    </form>
                </main>
            </div>
        </>
    );
}
