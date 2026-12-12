import { useForm } from '@inertiajs/react';
import {
    storeTestimonial,
    updateTestimonial,
} from '@/actions/App/Http/Controllers/Admin/GalleryController';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import type { AdminTestimonial } from '@/components/admin/gallery/gallery-types';
import { Button } from '@/components/ui/button';
import {
    DialogClose,
    DialogCloseButton,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';

type TestimonialFormData = {
    name: string;
    descriptor: string;
    quote: string;
    is_visible: boolean;
};

/** "Tambah testimoni" (`testimonial` is `null`) and "Ubah testimoni" dialog (a bottom sheet below `lg`). Mount it only while open. */
export function TestimonialDialog({
    testimonial,
    onClose,
}: {
    testimonial: AdminTestimonial | null;
    onClose: () => void;
}) {
    const form = useForm<TestimonialFormData>({
        name: testimonial?.name ?? '',
        descriptor: testimonial?.descriptor ?? '',
        quote: testimonial?.quote ?? '',
        is_visible: testimonial?.isVisible ?? true,
    });
    const { data, setData, errors } = form;

    const submit = () => {
        const options = { preserveScroll: true, onSuccess: onClose };

        if (testimonial) {
            form.put(updateTestimonial.url(testimonial.id), options);
        } else {
            form.post(storeTestimonial().url, options);
        }
    };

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
                aria-describedby="testimonial-dialog-description"
            >
                <DialogHeader className="flex-row items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <DialogTitle>
                            {testimonial
                                ? 'Ubah testimoni'
                                : 'Tambah testimoni'}
                        </DialogTitle>
                        <DialogDescription id="testimonial-dialog-description">
                            Kutipan pembeli yang tampil di halaman Galeri dan
                            Beranda.
                        </DialogDescription>
                    </div>
                    <DialogCloseButton aria-label="Tutup" />
                </DialogHeader>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        submit();
                    }}
                >
                    <AdminField
                        id="testimonial-name"
                        label="Nama"
                        error={errors.name}
                    >
                        <Input
                            id="testimonial-name"
                            maxLength={120}
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            aria-invalid={Boolean(errors.name)}
                        />
                    </AdminField>
                    <AdminField
                        id="testimonial-descriptor"
                        label="Keterangan (opsional)"
                        helper="Contoh: Petani kopi · Purwokerto"
                        error={errors.descriptor}
                    >
                        <Input
                            id="testimonial-descriptor"
                            maxLength={120}
                            value={data.descriptor}
                            onChange={(event) =>
                                setData('descriptor', event.target.value)
                            }
                            aria-invalid={Boolean(errors.descriptor)}
                        />
                    </AdminField>
                    <AdminField
                        id="testimonial-quote"
                        label="Kutipan"
                        error={errors.quote}
                    >
                        <Textarea
                            id="testimonial-quote"
                            rows={4}
                            maxLength={1000}
                            value={data.quote}
                            onChange={(event) =>
                                setData('quote', event.target.value)
                            }
                            aria-invalid={Boolean(errors.quote)}
                        />
                    </AdminField>
                    <AdminToggleRow
                        id="testimonial-visible"
                        title="Tampil di website"
                        description="Matikan untuk menyembunyikan sementara"
                        checked={data.is_visible}
                        onCheckedChange={(checked) =>
                            setData('is_visible', checked)
                        }
                    />
                    <DialogFooter className="pt-2 max-lg:grid max-lg:grid-cols-2">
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
