import { Head, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import { AdminMobileModuleHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AdminLayout } from '@/layouts/admin-layout';
import {
    update,
    updatePassword,
} from '@/actions/App/Http/Controllers/Admin/AccountController';
import type { AuthUser } from '@/types/domain';

/**
 * Akun (route `admin.account`): profile (name, email) and password change.
 * No design reference exists; it composes the existing admin card, field and
 * input patterns. Changing the email or the password requires the current
 * password; the password change signs out the other sessions.
 */
export default function Account({ user }: { user: AuthUser }) {
    const profile = useForm({
        name: user.name,
        email: user.email,
        current_password: '',
    });
    const password = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <>
            <Head title="Akun" />
            <AdminMobileModuleHeader title="Akun" />
            <AdminPageHeader
                title="Akun"
                description="Profil dan kata sandi administrator."
            />
            <div className="mt-4 flex max-w-xl flex-col gap-4 lg:mt-6">
                <AdminCard>
                    <h2 className="text-h3 text-content">Profil</h2>
                    <form
                        className="mt-4 flex flex-col gap-4"
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault();
                            profile.put(update().url, {
                                preserveScroll: true,
                                onSuccess: () =>
                                    profile.reset('current_password'),
                            });
                        }}
                    >
                        <AdminField
                            id="account-name"
                            label="Nama"
                            helper={profile.errors.name}
                        >
                            <Input
                                id="account-name"
                                value={profile.data.name}
                                onChange={(e) =>
                                    profile.setData('name', e.target.value)
                                }
                                aria-invalid={Boolean(profile.errors.name)}
                            />
                        </AdminField>
                        <AdminField
                            id="account-email"
                            label="Email"
                            helper={
                                profile.errors.email ?? 'Digunakan untuk masuk.'
                            }
                        >
                            <Input
                                id="account-email"
                                type="email"
                                value={profile.data.email}
                                onChange={(e) =>
                                    profile.setData('email', e.target.value)
                                }
                                aria-invalid={Boolean(profile.errors.email)}
                            />
                        </AdminField>
                        {profile.data.email !== user.email ? (
                            <AdminField
                                id="account-profile-password"
                                label="Kata sandi saat ini"
                                helper={
                                    profile.errors.current_password ??
                                    'Diperlukan untuk mengganti email.'
                                }
                            >
                                <Input
                                    id="account-profile-password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={profile.data.current_password}
                                    onChange={(e) =>
                                        profile.setData(
                                            'current_password',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        profile.errors.current_password,
                                    )}
                                />
                            </AdminField>
                        ) : null}
                        <Button
                            type="submit"
                            disabled={profile.processing}
                            className="self-start"
                        >
                            Simpan profil
                        </Button>
                    </form>
                </AdminCard>
                <AdminCard>
                    <h2 className="text-h3 text-content">Ganti kata sandi</h2>
                    <form
                        className="mt-4 flex flex-col gap-4"
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault();
                            password.put(updatePassword().url, {
                                preserveScroll: true,
                                onSuccess: () => password.reset(),
                            });
                        }}
                    >
                        <AdminField
                            id="account-current"
                            label="Kata sandi saat ini"
                            helper={password.errors.current_password}
                        >
                            <Input
                                id="account-current"
                                type="password"
                                autoComplete="current-password"
                                value={password.data.current_password}
                                onChange={(e) =>
                                    password.setData(
                                        'current_password',
                                        e.target.value,
                                    )
                                }
                                aria-invalid={Boolean(
                                    password.errors.current_password,
                                )}
                            />
                        </AdminField>
                        <AdminField
                            id="account-new"
                            label="Kata sandi baru"
                            helper={
                                password.errors.password ??
                                'Minimal 10 karakter, berisi huruf dan angka.'
                            }
                        >
                            <Input
                                id="account-new"
                                type="password"
                                autoComplete="new-password"
                                value={password.data.password}
                                onChange={(e) =>
                                    password.setData('password', e.target.value)
                                }
                                aria-invalid={Boolean(password.errors.password)}
                            />
                        </AdminField>
                        <AdminField
                            id="account-confirm"
                            label="Ulangi kata sandi baru"
                        >
                            <Input
                                id="account-confirm"
                                type="password"
                                autoComplete="new-password"
                                value={password.data.password_confirmation}
                                onChange={(e) =>
                                    password.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                            />
                        </AdminField>
                        <Button
                            type="submit"
                            disabled={password.processing}
                            className="self-start"
                        >
                            Ganti kata sandi
                        </Button>
                    </form>
                </AdminCard>
            </div>
        </>
    );
}

Account.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
