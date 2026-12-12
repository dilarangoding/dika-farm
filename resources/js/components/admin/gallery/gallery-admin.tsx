import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroyPhoto,
    reorderPhotos,
    updatePhoto,
} from '@/actions/App/Http/Controllers/Admin/GalleryController';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { DeleteConfirmModal } from '@/components/admin/delete-confirm-modal';
import type { AdminGalleryPhoto } from '@/components/admin/gallery/gallery-types';
import { PhotoDialog } from '@/components/admin/gallery/photo-dialog';
import { RowActions } from '@/components/admin/gallery/row-actions';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

/** Outline button from `lg`, a text action ("Unggah", "+ Tambah") on mobile, as in the final. */
export const mobileTextAction =
    'max-lg:h-11 max-lg:border-0 max-lg:bg-transparent max-lg:px-2 max-lg:text-forest';

type PhotoDialogState = { photo: AdminGalleryPhoto | null } | null;

/**
 * "Galeri foto" card: 3-column grid of photos with captions. Each photo has a
 * visibility switch (persisted immediately), move up / move down (the order is
 * saved through the reorder route), edit and delete (confirmation Modal).
 * "Unggah foto" opens the upload Modal.
 */
export function GalleryPhotosCard({
    photos,
    categories,
}: {
    photos: readonly AdminGalleryPhoto[];
    categories: readonly string[];
}) {
    const [dialog, setDialog] = useState<PhotoDialogState>(null);
    const [deleting, setDeleting] = useState<AdminGalleryPhoto | null>(null);
    const [busy, setBusy] = useState(false);

    const requestOptions = {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onFinish: () => setBusy(false),
    };

    const move = (index: number, delta: -1 | 1) => {
        const ids = photos.map((photo) => photo.id);

        [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
        router.patch(reorderPhotos().url, { ids }, requestOptions);
    };

    const toggleVisible = (photo: AdminGalleryPhoto, isVisible: boolean) => {
        router.put(
            updatePhoto.url(photo.id),
            {
                caption: photo.caption,
                category: photo.category,
                is_visible: isVisible,
            },
            requestOptions,
        );
    };

    const confirmDelete = () => {
        if (deleting) {
            router.delete(destroyPhoto.url(deleting.id), {
                ...requestOptions,
                onFinish: () => {
                    setBusy(false);
                    setDeleting(null);
                },
            });
        }
    };

    return (
        <AdminCard
            aria-labelledby="gallery-photos-title"
            className="w-full min-w-0 flex-1"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2
                        id="gallery-photos-title"
                        className="text-h3 text-content"
                    >
                        Galeri foto
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        {photos.length} foto · urutkan dengan tombol panah
                    </p>
                </div>
                <Button
                    variant="outline"
                    className={mobileTextAction}
                    onClick={() => setDialog({ photo: null })}
                >
                    <ResponsiveText mobile="Unggah" desktop="Unggah foto" />
                </Button>
            </div>
            {photos.length > 0 ? (
                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3">
                    {photos.map((photo, index) => (
                        <li key={photo.id}>
                            <img
                                src={photo.url ?? samplePhoto}
                                alt=""
                                className={cn(
                                    'h-23 w-full rounded-card object-cover lg:h-30',
                                    !photo.isVisible && 'opacity-50',
                                )}
                            />
                            <p className="mt-2 text-caption text-content">
                                {photo.caption}
                            </p>
                            <p className="text-caption text-content-muted">
                                {photo.category}
                            </p>
                            <label className="mt-1 flex items-center gap-2 text-caption text-content-muted">
                                <Switch
                                    aria-label={`Tampil di website: ${photo.caption}`}
                                    checked={photo.isVisible}
                                    disabled={busy}
                                    onChange={(event) =>
                                        toggleVisible(
                                            photo,
                                            event.target.checked,
                                        )
                                    }
                                />
                                {photo.isVisible
                                    ? 'Tampil di website'
                                    : 'Disembunyikan'}
                            </label>
                            <RowActions
                                subject={`foto ${photo.caption}`}
                                isFirst={index === 0}
                                isLast={index === photos.length - 1}
                                busy={busy}
                                onMove={(delta) => move(index, delta)}
                                onEdit={() => setDialog({ photo })}
                                onDelete={() => setDeleting(photo)}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-body text-content-muted">
                    Belum ada foto. Unggah foto pertama untuk halaman Galeri.
                </p>
            )}
            {dialog ? (
                <PhotoDialog
                    key={dialog.photo?.id ?? 'new'}
                    photo={dialog.photo}
                    categories={categories}
                    onClose={() => setDialog(null)}
                />
            ) : null}
            {deleting ? (
                <DeleteConfirmModal
                    title="Hapus foto ini?"
                    description={`Foto “${deleting.caption}” akan hilang dari halaman Galeri.`}
                    confirmLabel="Hapus foto"
                    open
                    processing={busy}
                    onOpenChange={(open) => {
                        if (!open) {
                            setDeleting(null);
                        }
                    }}
                    onConfirm={confirmDelete}
                />
            ) : null}
        </AdminCard>
    );
}
