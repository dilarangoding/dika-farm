import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import {
    destroy,
    store,
    update,
} from '@/actions/App/Http/Controllers/Admin/ContactController';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { useState } from 'react';
import type { AdminContact } from '@/types/domain';

/**
 * Add / edit dialog of one WhatsApp contact. Mount it only while open (the
 * form starts from `contact`, or blank when adding). The number may be typed as
 * 08… or 628…: the server normalises it. A contact is only activated with a
 * valid number; the server's message is shown on the switch row.
 */
export function ContactFormModal({
    contact,
    onClose,
}: {
    contact: AdminContact | null;
    onClose: () => void;
}) {
    const form = useForm({
        name: contact?.name ?? '',
        role: contact?.role ?? '',
        description: contact?.description ?? '',
        whatsapp: contact?.whatsapp ?? '',
        is_active: contact?.isActive ?? false,
    });
    const { data, setData, errors } = form;
    const title = contact
        ? `Ubah kontak ${contact.name}`
        : 'Tambah nomor WhatsApp';

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent
                sheetOnMobile
                aria-describedby="contact-form-description"
            >
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription id="contact-form-description">
                    Pengunjung memilih nomor ini untuk memulai chat WhatsApp.
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();

                        const options = {
                            preserveScroll: true,
                            onSuccess: onClose,
                        };

                        if (contact) {
                            form.put(update.url(contact.id), options);
                        } else {
                            form.post(store().url, options);
                        }
                    }}
                >
                    <AdminField
                        id="contact-name"
                        label="Nama"
                        error={errors.name}
                    >
                        <Input
                            id="contact-name"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            aria-invalid={Boolean(errors.name)}
                        />
                    </AdminField>
                    <AdminField
                        id="contact-role"
                        label="Peran (opsional)"
                        error={errors.role}
                    >
                        <Input
                            id="contact-role"
                            value={data.role}
                            onChange={(event) =>
                                setData('role', event.target.value)
                            }
                            aria-invalid={Boolean(errors.role)}
                        />
                    </AdminField>
                    <AdminField
                        id="contact-description"
                        label="Keterangan (opsional)"
                        error={errors.description}
                    >
                        <Input
                            id="contact-description"
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            aria-invalid={Boolean(errors.description)}
                        />
                    </AdminField>
                    <AdminField
                        id="contact-whatsapp"
                        label="Nomor WhatsApp"
                        helper="Boleh ditulis 08… atau 628…"
                        error={errors.whatsapp}
                    >
                        <Input
                            id="contact-whatsapp"
                            type="tel"
                            inputMode="tel"
                            autoComplete="off"
                            value={data.whatsapp}
                            onChange={(event) =>
                                setData('whatsapp', event.target.value)
                            }
                            aria-invalid={Boolean(errors.whatsapp)}
                        />
                    </AdminField>
                    <div>
                        <AdminToggleRow
                            id="contact-active"
                            title="Tampilkan di website"
                            description="Kontak aktif muncul di tombol WhatsApp"
                            checked={data.is_active}
                            onCheckedChange={(checked) =>
                                setData('is_active', checked)
                            }
                        />
                        {errors.is_active ? (
                            <p
                                role="alert"
                                className="mt-2 text-caption text-error"
                            >
                                {errors.is_active}
                            </p>
                        ) : null}
                    </div>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}

/** "Hapus kontak …?" confirmation; mount it only while open. */
export function DeleteContactModal({
    contact,
    onClose,
}: {
    contact: AdminContact;
    onClose: () => void;
}) {
    const [processing, setProcessing] = useState(false);

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent
                sheetOnMobile
                aria-describedby="delete-contact-description"
            >
                <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-error-soft text-error"
                >
                    <Trash2 className="size-5" />
                </span>
                <DialogTitle>Hapus kontak {contact.name}?</DialogTitle>
                <DialogDescription id="delete-contact-description">
                    Nomor ini tidak lagi muncul di tombol WhatsApp website.
                    Untuk menyembunyikan sementara, matikan sakelarnya saja.
                </DialogDescription>
                <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                    <DialogClose asChild>
                        <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() =>
                            router.delete(destroy.url(contact.id), {
                                preserveScroll: true,
                                preserveState: true,
                                onStart: () => setProcessing(true),
                                onFinish: () => {
                                    setProcessing(false);
                                    onClose();
                                },
                            })
                        }
                        className={buttonClassName(
                            'primary',
                            'bg-clay disabled:opacity-80',
                        )}
                    >
                        Hapus kontak
                    </button>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
