import { useForm } from '@inertiajs/react';
import { useRef } from 'react';
import {
    storePhoto,
    updatePhoto,
} from '@/actions/App/Http/Controllers/Admin/GalleryController';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import type { AdminGalleryPhoto } from '@/components/admin/gallery/gallery-types';
import { Button } from '@/components/ui/button';
import {
    DialogClose,
    DialogCloseButton,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';

type PhotoFormData = {
    image: File | null;
    caption: string;
    category: string;
    is_visible: boolean;
};

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * "Unggah foto" (`photo` is `null`) and "Ubah foto" dialog (a bottom sheet
 * below `lg`). Uploading sends the image with caption, category and visibility
 * (multipart); editing sends the three text fields only, because the server
 * does not accept a new image for an existing photo. Mount it only while open.
 */
export function PhotoDialog({
    photo,
    categories,
    onClose,
}: {
    photo: AdminGalleryPhoto | null;
    categories: readonly string[];
    onClose: () => void;
}) {
    const form = useForm<PhotoFormData>({
        image: null,
        caption: photo?.caption ?? '',
        category: photo?.category ?? categories[0] ?? '',
        is_visible: photo?.isVisible ?? true,
    });
    const { data, setData, errors } = form;
    const fileInput = useRef<HTMLInputElement>(null);

    const submit = () => {
        if (photo) {
            form.transform(({ caption, category, is_visible }) => ({
                caption,
                category,
                is_visible,
            }));
            form.put(updatePhoto.url(photo.id), {
                preserveScroll: true,
                onSuccess: onClose,
            });
        } else {
            form.transform((current) => current);
            form.post(storePhoto().url, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: onClose,
            });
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
                aria-describedby="photo-dialog-description"
            >
                <DialogHeader className="flex-row items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <DialogTitle>
                            {photo ? 'Ubah foto' : 'Unggah foto'}
                        </DialogTitle>
                        <DialogDescription id="photo-dialog-description">
                            {photo
                                ? 'Foto tidak bisa diganti; unggah foto baru bila perlu.'
                                : 'JPG, PNG, atau WebP.'}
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
                    {photo ? null : (
                        <AdminField
                            label="Foto"
                            helper={
                                data.image
                                    ? data.image.name
                                    : 'Belum ada foto dipilih'
                            }
                            error={errors.image}
                        >
                            <Button
                                variant="outline"
                                onClick={() => fileInput.current?.click()}
                            >
                                Pilih foto
                            </Button>
                            <input
                                ref={fileInput}
                                type="file"
                                accept={acceptedTypes.join(',')}
                                className="sr-only"
                                tabIndex={-1}
                                aria-label="Pilih foto galeri"
                                onChange={(event) => {
                                    setData(
                                        'image',
                                        event.target.files?.[0] ?? null,
                                    );
                                    event.target.value = '';
                                }}
                            />
                        </AdminField>
                    )}
                    <AdminField
                        id="photo-caption"
                        label="Keterangan"
                        helper="Tampil di bawah foto"
                        error={errors.caption}
                    >
                        <Input
                            id="photo-caption"
                            maxLength={160}
                            value={data.caption}
                            onChange={(event) =>
                                setData('caption', event.target.value)
                            }
                            aria-invalid={Boolean(errors.caption)}
                        />
                    </AdminField>
                    <AdminField
                        id="photo-category"
                        label="Kategori"
                        helper="Dipakai filter di halaman Galeri"
                        error={errors.category}
                    >
                        <Select
                            id="photo-category"
                            aria-label="Kategori foto"
                            options={categories.map((name) => ({
                                value: name,
                                label: name,
                            }))}
                            value={data.category}
                            onValueChange={(value) =>
                                setData('category', value)
                            }
                            aria-invalid={Boolean(errors.category)}
                        />
                    </AdminField>
                    <AdminToggleRow
                        id="photo-visible"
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
                            {photo ? 'Simpan' : 'Unggah'}
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
