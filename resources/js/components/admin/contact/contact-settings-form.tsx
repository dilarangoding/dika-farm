import { useForm } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { update } from '@/actions/App/Http/Controllers/Admin/ContactSettingsController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import { ContactList } from '@/components/admin/contact/contact-list';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AdminBusinessSettings, AdminContact } from '@/types/domain';

/** Save payload of the settings form (the field names of `UpdateBusinessSettingsRequest`); quantities are typed as text, `''` max = unlimited. */
export type ContactSettingsData = {
    tagline: string;
    description: string;
    location_name: string;
    address: string;
    hours_text: string;
    directions_url: string;
    instagram_handle: string;
    tiktok_handle: string;
    copyright: string;
    opening_message_template: string;
    order_message_template: string;
    order_min_quantity: string;
    order_max_quantity: string;
    order_quantity_step: string;
};

/** Inertia form of the page; lives in the page so its header can submit it. */
export function useContactSettingsForm(settings: AdminBusinessSettings) {
    return useForm<ContactSettingsData>({
        tagline: settings.tagline ?? '',
        description: settings.description ?? '',
        location_name: settings.location_name ?? '',
        address: settings.address ?? '',
        hours_text: settings.hours_text ?? '',
        directions_url: settings.directions_url ?? '',
        instagram_handle: settings.instagram_handle ?? '',
        tiktok_handle: settings.tiktok_handle ?? '',
        copyright: settings.copyright ?? '',
        opening_message_template: settings.opening_message_template ?? '',
        order_message_template: settings.order_message_template ?? '',
        order_min_quantity: String(settings.order_min_quantity),
        order_max_quantity:
            settings.order_max_quantity === null
                ? ''
                : String(settings.order_max_quantity),
        order_quantity_step: String(settings.order_quantity_step),
    });
}

export type ContactSettingsFormState = ReturnType<
    typeof useContactSettingsForm
>;

const digitsOnly = (value: string): string => value.replace(/\D/g, '');

/**
 * Cards of Pengaturan kontak: Nomor WhatsApp (managed contacts + opening
 * message), Alamat dan jam buka, Tentang DikaFarm, Titik lokasi di peta, Media
 * sosial and Pesanan lewat WhatsApp (order message and the public quantity
 * rules). Fields bind to the Inertia `form` (PUT admin.contactSettings.update,
 * submitted from the page header or the mobile button); the contacts save on
 * their own. Below `lg` (Admin Mobile · Pengaturan Kontak.png) the two columns
 * dissolve into one stack in the same card order and a full-width "Simpan
 * perubahan" ends the form.
 */
export function ContactSettingsForm({
    form,
    contacts,
}: {
    form: ContactSettingsFormState;
    contacts: readonly AdminContact[];
}) {
    const { data, setData, errors } = form;

    return (
        <form
            id="contact-settings-form"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                form.put(update().url, { preserveScroll: true });
            }}
            className="mt-4 flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start"
        >
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4 max-lg:contents">
                <ContactList contacts={contacts}>
                    <AdminField
                        className="mt-4"
                        id="settings-message"
                        label="Pesan pembuka otomatis"
                        helper="[nama bibit] diisi otomatis dari halaman yang sedang dibuka."
                        error={errors.opening_message_template}
                    >
                        <Input
                            id="settings-message"
                            value={data.opening_message_template}
                            onChange={(event) =>
                                setData(
                                    'opening_message_template',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(
                                errors.opening_message_template,
                            )}
                        />
                    </AdminField>
                </ContactList>
                <AdminCard aria-labelledby="settings-address-title">
                    <h2
                        id="settings-address-title"
                        className="text-h3 text-content"
                    >
                        Alamat dan jam buka
                    </h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                        Tampil di footer dan halaman Lokasi & Kontak.
                    </p>
                    <AdminField
                        className="mt-4"
                        id="settings-location-name"
                        label="Nama lokasi"
                        helper="Contoh: Kebun DikaFarm"
                        error={errors.location_name}
                    >
                        <Input
                            id="settings-location-name"
                            value={data.location_name}
                            onChange={(event) =>
                                setData('location_name', event.target.value)
                            }
                            aria-invalid={Boolean(errors.location_name)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="settings-address"
                        label="Alamat kebun"
                        helper="Tulis sampai kecamatan dan kabupaten"
                        error={errors.address}
                    >
                        <Input
                            id="settings-address"
                            value={data.address}
                            onChange={(event) =>
                                setData('address', event.target.value)
                            }
                            aria-invalid={Boolean(errors.address)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="settings-hours"
                        label="Jam buka"
                        helper="Minggu dan hari besar tutup"
                        error={errors.hours_text}
                    >
                        <Input
                            id="settings-hours"
                            value={data.hours_text}
                            onChange={(event) =>
                                setData('hours_text', event.target.value)
                            }
                            aria-invalid={Boolean(errors.hours_text)}
                        />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="settings-about-title">
                    <h2
                        id="settings-about-title"
                        className="text-h3 text-content"
                    >
                        Tentang DikaFarm
                    </h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                        Tampil di beranda dan footer website.
                    </p>
                    <AdminField
                        className="mt-4"
                        id="settings-tagline"
                        label="Slogan"
                        error={errors.tagline}
                    >
                        <Input
                            id="settings-tagline"
                            value={data.tagline}
                            onChange={(event) =>
                                setData('tagline', event.target.value)
                            }
                            aria-invalid={Boolean(errors.tagline)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="settings-description"
                        label="Deskripsi singkat"
                        error={errors.description}
                    >
                        <Textarea
                            id="settings-description"
                            rows={4}
                            className="h-30"
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            aria-invalid={Boolean(errors.description)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="settings-copyright"
                        label="Teks hak cipta"
                        helper="Tampil di bagian bawah footer"
                        error={errors.copyright}
                    >
                        <Input
                            id="settings-copyright"
                            value={data.copyright}
                            onChange={(event) =>
                                setData('copyright', event.target.value)
                            }
                            aria-invalid={Boolean(errors.copyright)}
                        />
                    </AdminField>
                </AdminCard>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-4 max-lg:contents lg:w-92">
                <AdminCard aria-labelledby="settings-map-title">
                    <h2
                        id="settings-map-title"
                        className="text-h3 text-content"
                    >
                        Titik lokasi di peta
                    </h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                        Tempel tautan Google Maps kebun.
                    </p>
                    <div className="mt-4 flex h-40 flex-col items-center justify-center gap-3 rounded-card bg-surface-soft text-caption text-content-muted">
                        <MapPin
                            aria-hidden="true"
                            className="size-5 text-forest"
                        />
                        Pratinjau peta muncul setelah tautan disimpan
                    </div>
                    <AdminField
                        className="mt-4"
                        id="settings-maps"
                        label="Tautan Google Maps"
                        helper="Buka Google Maps, pilih Bagikan, lalu salin tautan (https://…)"
                        error={errors.directions_url}
                    >
                        <Input
                            id="settings-maps"
                            type="url"
                            inputMode="url"
                            value={data.directions_url}
                            onChange={(event) =>
                                setData('directions_url', event.target.value)
                            }
                            aria-invalid={Boolean(errors.directions_url)}
                        />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="settings-social-title">
                    <h2
                        id="settings-social-title"
                        className="text-h3 text-content"
                    >
                        Media sosial
                    </h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                        Kosongkan yang tidak dipakai.
                    </p>
                    <AdminField
                        className="mt-4"
                        id="settings-instagram"
                        label="Instagram"
                        helper="Nama akun saja, tanpa @ dan spasi"
                        error={errors.instagram_handle}
                    >
                        <Input
                            id="settings-instagram"
                            placeholder="nama_akun"
                            value={data.instagram_handle}
                            onChange={(event) =>
                                setData('instagram_handle', event.target.value)
                            }
                            aria-invalid={Boolean(errors.instagram_handle)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="settings-tiktok"
                        label="TikTok (opsional)"
                        helper={
                            data.tiktok_handle
                                ? 'Nama akun saja, tanpa @ dan spasi'
                                : 'Belum diisi'
                        }
                        error={errors.tiktok_handle}
                    >
                        <Input
                            id="settings-tiktok"
                            placeholder="nama_akun"
                            value={data.tiktok_handle}
                            onChange={(event) =>
                                setData('tiktok_handle', event.target.value)
                            }
                            aria-invalid={Boolean(errors.tiktok_handle)}
                        />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="settings-order-title">
                    <h2
                        id="settings-order-title"
                        className="text-h3 text-content"
                    >
                        Pesanan lewat WhatsApp
                    </h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                        Pesan dan aturan jumlah di formulir pemesanan website.
                    </p>
                    <AdminField
                        className="mt-4"
                        id="settings-order-message"
                        label="Pesan pesanan"
                        helper="Isi pesan yang dikirim pembeli saat memesan."
                        error={errors.order_message_template}
                    >
                        <Textarea
                            id="settings-order-message"
                            rows={4}
                            className="h-30"
                            value={data.order_message_template}
                            onChange={(event) =>
                                setData(
                                    'order_message_template',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(
                                errors.order_message_template,
                            )}
                        />
                    </AdminField>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <AdminField
                            id="settings-order-min"
                            label="Jumlah minimum"
                            error={errors.order_min_quantity}
                        >
                            <Input
                                id="settings-order-min"
                                inputMode="numeric"
                                value={data.order_min_quantity}
                                onChange={(event) =>
                                    setData(
                                        'order_min_quantity',
                                        digitsOnly(event.target.value),
                                    )
                                }
                                aria-invalid={Boolean(
                                    errors.order_min_quantity,
                                )}
                            />
                        </AdminField>
                        <AdminField
                            id="settings-order-max"
                            label="Jumlah maksimum"
                            helper="Kosongkan bila tanpa batas"
                            error={errors.order_max_quantity}
                        >
                            <Input
                                id="settings-order-max"
                                inputMode="numeric"
                                placeholder="Tanpa batas"
                                value={data.order_max_quantity}
                                onChange={(event) =>
                                    setData(
                                        'order_max_quantity',
                                        digitsOnly(event.target.value),
                                    )
                                }
                                aria-invalid={Boolean(
                                    errors.order_max_quantity,
                                )}
                            />
                        </AdminField>
                    </div>
                    <AdminField
                        className="mt-4"
                        id="settings-order-step"
                        label="Kelipatan jumlah"
                        helper="Jumlah pesanan naik per kelipatan ini"
                        error={errors.order_quantity_step}
                    >
                        <Input
                            id="settings-order-step"
                            inputMode="numeric"
                            value={data.order_quantity_step}
                            onChange={(event) =>
                                setData(
                                    'order_quantity_step',
                                    digitsOnly(event.target.value),
                                )
                            }
                            aria-invalid={Boolean(errors.order_quantity_step)}
                        />
                    </AdminField>
                </AdminCard>
            </div>
            <Button
                type="submit"
                disabled={form.processing}
                className="w-full max-lg:order-5 lg:hidden"
            >
                Simpan perubahan
            </Button>
        </form>
    );
}
