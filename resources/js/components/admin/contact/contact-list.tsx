import { router } from '@inertiajs/react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
    reorder,
    update,
} from '@/actions/App/Http/Controllers/Admin/ContactController';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import {
    ContactFormModal,
    DeleteContactModal,
} from '@/components/admin/contact/contact-modals';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { AdminContact } from '@/types/domain';

const iconButtonClasses =
    'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50';

/**
 * "Nomor WhatsApp" card of Pengaturan kontak: the contacts in display order
 * with an activate switch (persisted at once; inactive contacts show it off),
 * up/down reorder buttons, edit and delete. Adding and editing use a Modal.
 * It saves independently of the settings form, which is why it holds no field
 * of it; the opening message field is passed as `children`.
 */
export function ContactList({
    contacts,
    children,
}: {
    contacts: readonly AdminContact[];
    children?: ReactNode;
}) {
    const [editing, setEditing] = useState<AdminContact | 'new' | null>(null);
    const [deleting, setDeleting] = useState<AdminContact | null>(null);
    const [pendingActive, setPendingActive] = useState<Record<number, boolean>>(
        {},
    );
    const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
    const [busy, setBusy] = useState(false);

    const setActive = (contact: AdminContact, value: boolean) => {
        setPendingActive((current) => ({ ...current, [contact.id]: value }));
        setRowErrors((current) => {
            const next = { ...current };

            delete next[contact.id];

            return next;
        });
        router.put(
            update.url(contact.id),
            {
                name: contact.name,
                role: contact.role,
                description: contact.description,
                whatsapp: contact.whatsapp,
                is_active: value,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onError: (errors) =>
                    setRowErrors((current) => ({
                        ...current,
                        [contact.id]:
                            errors.is_active ??
                            errors.whatsapp ??
                            Object.values(errors)[0] ??
                            'Perubahan tidak dapat disimpan.',
                    })),
                onFinish: () =>
                    setPendingActive((current) => {
                        const next = { ...current };

                        delete next[contact.id];

                        return next;
                    }),
            },
        );
    };

    const move = (index: number, delta: -1 | 1) => {
        const ids = contacts.map((contact) => contact.id);

        [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
        router.patch(
            reorder().url,
            { ids },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <AdminCard aria-labelledby="settings-wa-title">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 id="settings-wa-title" className="text-h3 text-content">
                        Nomor WhatsApp
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        <ResponsiveText
                            mobile="Pengunjung memilih tujuan chat."
                            desktop="Pengunjung memilih tujuan chat. Matikan sakelar untuk menyembunyikan nomor sementara."
                        />
                    </p>
                </div>
                <Button variant="outline" onClick={() => setEditing('new')}>
                    <Plus aria-hidden="true" className="size-5" />
                    Tambah
                </Button>
            </div>
            {contacts.length > 0 ? (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                    {contacts.map((contact, index) => (
                        <li key={contact.id} className="py-4">
                            <div className="flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft text-whatsapp"
                                >
                                    <WhatsAppIcon className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p>
                                        <span className="text-label text-content max-lg:block">
                                            {contact.name}
                                        </span>{' '}
                                        <span className="text-body text-content">
                                            {contact.display ??
                                                'Belum ada nomor'}
                                        </span>
                                    </p>
                                    <p className="text-caption text-content-muted">
                                        {[contact.role, contact.description]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                </div>
                                <Switch
                                    aria-label={`Tampilkan ${contact.name}`}
                                    checked={
                                        pendingActive[contact.id] ??
                                        contact.isActive
                                    }
                                    onChange={(event) =>
                                        setActive(contact, event.target.checked)
                                    }
                                />
                            </div>
                            <div className="mt-2 flex items-center justify-end">
                                <button
                                    type="button"
                                    disabled={busy || index === 0}
                                    onClick={() => move(index, -1)}
                                    aria-label={`Naikkan ${contact.name}`}
                                    className={iconButtonClasses}
                                >
                                    <ChevronUp
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        busy || index === contacts.length - 1
                                    }
                                    onClick={() => move(index, 1)}
                                    aria-label={`Turunkan ${contact.name}`}
                                    className={iconButtonClasses}
                                >
                                    <ChevronDown
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(contact)}
                                    aria-label={`Ubah ${contact.name}`}
                                    className={iconButtonClasses}
                                >
                                    <Pencil
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleting(contact)}
                                    aria-label={`Hapus ${contact.name}`}
                                    className={`${iconButtonClasses} text-error`}
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                            </div>
                            {rowErrors[contact.id] ? (
                                <p
                                    role="alert"
                                    className="mt-1 text-caption text-error"
                                >
                                    {rowErrors[contact.id]}
                                </p>
                            ) : null}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 border-y border-line py-6 text-center text-body text-content-muted">
                    Belum ada nomor WhatsApp. Tambahkan nomor agar pengunjung
                    bisa memesan.
                </p>
            )}
            {children}
            {editing ? (
                <ContactFormModal
                    contact={editing === 'new' ? null : editing}
                    onClose={() => setEditing(null)}
                />
            ) : null}
            {deleting ? (
                <DeleteContactModal
                    contact={deleting}
                    onClose={() => setDeleting(null)}
                />
            ) : null}
        </AdminCard>
    );
}
