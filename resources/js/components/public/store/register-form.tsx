import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { LinkAction } from '@/components/public/link-action';
import { storeLinks } from '@/config/store-links';

export function RegisterForm({
    errors = {},
    defaults = {},
}: {
    errors?: { email?: string };
    defaults?: { email?: string };
}) {
    return (
        <StoreCard>
            {/* No submission until buyer accounts exist: the button is disabled. */}
            <form
                noValidate
                onSubmit={(event) => event.preventDefault()}
                className="flex flex-col gap-4"
            >
                <FormField id="register-name" label="Nama lengkap">
                    <Input
                        id="register-name"
                        name="name"
                        autoComplete="name"
                        placeholder="Contoh: Budi Santoso"
                    />
                </FormField>
                <FormField
                    id="register-email"
                    label="Email"
                    error={errors.email}
                >
                    <Input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="nama@email.com"
                        defaultValue={defaults.email}
                        aria-invalid={errors.email !== undefined}
                        aria-describedby={
                            errors.email ? 'register-email-error' : undefined
                        }
                    />
                </FormField>
                <FormField
                    id="register-phone"
                    label="Nomor WhatsApp"
                    helper="Dipakai admin untuk menghubungi soal pesanan."
                >
                    <Input
                        id="register-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="0812 3456 7890"
                    />
                </FormField>
                <FormField
                    id="register-password"
                    label="Kata sandi"
                    helper="Minimal 8 karakter."
                >
                    <Input
                        id="register-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                    />
                </FormField>
                <FormField
                    id="register-password-confirmation"
                    label="Ulangi kata sandi"
                >
                    <Input
                        id="register-password-confirmation"
                        name="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                    />
                </FormField>
                <Button type="submit" disabled>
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
