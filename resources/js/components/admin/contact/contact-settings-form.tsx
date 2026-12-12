import { MapPin, Pencil } from 'lucide-react';
import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { AdminField } from '@/components/admin/admin-field';
import { contactSettingsSample } from '@/components/admin/contact/contact-settings-content';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

/**
 * Four cards of Pengaturan kontak: Nomor WhatsApp (per-contact switch, disabled
 * edit pencil, opening message), Alamat dan jam buka, Titik lokasi di peta
 * (placeholder preview + Google Maps link field) and Media sosial. Every field
 * is local state; **nothing is saved and `publicSite` is never changed**.
 * Editing a contact row has no reference, so its pencil is disabled (and not
 * drawn on mobile). Below `lg` (Admin Mobile · Pengaturan Kontak.png) the two
 * columns dissolve into one stack in the same card order, the contact names sit
 * on their own line (long numbers and URLs wrap inside the 100 % wide fields)
 * and a full-width disabled "Simpan perubahan" ends the form.
 */
export function ContactSettingsForm() {
    const sample = contactSettingsSample;
    const [visible, setVisible] = useState<Record<string, boolean>>(() => Object.fromEntries(sample.contacts.map((item) => [item.id, item.visible])));
    const [message, setMessage] = useState(sample.openingMessage);
    const [address, setAddress] = useState(sample.address);
    const [hours, setHours] = useState(sample.hours);
    const [mapsUrl, setMapsUrl] = useState(sample.mapsUrl);
    const [instagram, setInstagram] = useState(sample.instagram);
    const [tiktok, setTiktok] = useState(sample.tiktok);

    return (
        <form onSubmit={(event) => event.preventDefault()} className="mt-4 flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start">
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4 max-lg:contents">
                <AdminCard aria-labelledby="settings-wa-title">
                    <h2 id="settings-wa-title" className="text-h3 text-content">Nomor WhatsApp</h2>
                    <p className="mt-1 text-caption text-content-muted"><ResponsiveText mobile="Pengunjung memilih tujuan chat." desktop="Pengunjung memilih tujuan chat. Matikan sakelar untuk menyembunyikan nomor sementara." /></p>
                    <ul className="mt-4 divide-y divide-line border-y border-line">
                        {sample.contacts.map((contact) => (
                            <li key={contact.id} className="flex items-center gap-3 py-4">
                                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft text-whatsapp"><WhatsAppIcon className="size-5" /></span>
                                <div className="min-w-0 flex-1">
                                    <p><span className="text-label text-content max-lg:block">{contact.name}</span> <span className="text-body text-content">{contact.phone}</span></p>
                                    <p className="text-caption text-content-muted">{contact.description}</p>
                                </div>
                                <Switch aria-label={`Tampilkan ${contact.name}`} checked={visible[contact.id]} onChange={(event) => setVisible((current) => ({ ...current, [contact.id]: event.target.checked }))} />
                                <button type="button" disabled aria-label={`Ubah ${contact.name} (belum tersedia)`} className="grid size-9 cursor-not-allowed place-items-center rounded-full text-content max-lg:hidden"><Pencil aria-hidden="true" className="size-5" /></button>
                            </li>
                        ))}
                    </ul>
                    <AdminField className="mt-4" id="settings-message" label="Pesan pembuka otomatis" helper="[nama bibit] diisi otomatis dari halaman yang sedang dibuka.">
                        <Input id="settings-message" value={message} onChange={(event) => setMessage(event.target.value)} />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="settings-address-title">
                    <h2 id="settings-address-title" className="text-h3 text-content">Alamat dan jam buka</h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">Tampil di footer dan halaman Lokasi & Kontak.</p>
                    <AdminField className="mt-4" id="settings-address" label="Alamat kebun" helper="Tulis sampai kecamatan dan kabupaten"><Input id="settings-address" value={address} onChange={(event) => setAddress(event.target.value)} /></AdminField>
                    <AdminField className="mt-4" id="settings-hours" label="Jam buka" helper="Minggu dan hari besar tutup"><Input id="settings-hours" value={hours} onChange={(event) => setHours(event.target.value)} /></AdminField>
                </AdminCard>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-4 max-lg:contents lg:w-92">
                <AdminCard aria-labelledby="settings-map-title">
                    <h2 id="settings-map-title" className="text-h3 text-content">Titik lokasi di peta</h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">Tempel tautan Google Maps kebun.</p>
                    <div className="mt-4 flex h-40 flex-col items-center justify-center gap-3 rounded-card bg-surface-soft text-caption text-content-muted">
                        <MapPin aria-hidden="true" className="size-5 text-forest" />
                        Pratinjau peta muncul setelah tautan disimpan
                    </div>
                    <AdminField className="mt-4" id="settings-maps" label="Tautan Google Maps" helper="Buka Google Maps, pilih Bagikan, lalu salin tautan"><Input id="settings-maps" value={mapsUrl} onChange={(event) => setMapsUrl(event.target.value)} /></AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="settings-social-title">
                    <h2 id="settings-social-title" className="text-h3 text-content">Media sosial</h2>
                    <p className="mt-1 text-caption text-content-muted max-lg:hidden">Kosongkan yang tidak dipakai.</p>
                    <AdminField className="mt-4" id="settings-instagram" label="Instagram" helper="Tanpa tanda spasi"><Input id="settings-instagram" value={instagram} onChange={(event) => setInstagram(event.target.value)} /></AdminField>
                    <AdminField className="mt-4" id="settings-tiktok" label="TikTok (opsional)" helper={tiktok ? 'Tanpa tanda spasi' : 'Belum diisi'}><Input id="settings-tiktok" placeholder="@nama_akun" value={tiktok} onChange={(event) => setTiktok(event.target.value)} /></AdminField>
                </AdminCard>
            </div>
            <Button disabled className="w-full disabled:opacity-80 max-lg:order-5 lg:hidden">Simpan perubahan</Button>
        </form>
    );
}
