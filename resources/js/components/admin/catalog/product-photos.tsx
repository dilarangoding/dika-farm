import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import {
    destroy,
    reorder,
    store,
} from '@/actions/App/Http/Controllers/Admin/ProductImageController';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import type { ProductImageData } from '@/types/domain';

export const maxPhotos = 5;
const maxPhotoBytes = 5 * 1024 * 1024;
const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

const iconButtonClasses =
    'grid size-10 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50';

function PhotoControls({
    number,
    isFirst,
    isLast,
    busy,
    onMove,
    onRemove,
}: {
    number: number;
    isFirst: boolean;
    isLast: boolean;
    busy: boolean;
    onMove: (delta: -1 | 1) => void;
    onRemove: () => void;
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex">
                <button
                    type="button"
                    disabled={busy || isFirst}
                    onClick={() => onMove(-1)}
                    aria-label={`Naikkan foto ${number}`}
                    className={iconButtonClasses}
                >
                    <ArrowUp aria-hidden="true" className="size-5" />
                </button>
                <button
                    type="button"
                    disabled={busy || isLast}
                    onClick={() => onMove(1)}
                    aria-label={`Turunkan foto ${number}`}
                    className={iconButtonClasses}
                >
                    <ArrowDown aria-hidden="true" className="size-5" />
                </button>
            </div>
            <button
                type="button"
                disabled={busy}
                onClick={onRemove}
                aria-label={`Hapus foto ${number}`}
                className={`${iconButtonClasses} text-error`}
            >
                <Trash2 aria-hidden="true" className="size-5" />
            </button>
        </div>
    );
}

/**
 * "Foto bibit" card of the product form: up to five photos, the first is the
 * cover ("Sampul"). Upload (JPEG, PNG or WebP up to 5 MB; the server is
 * authoritative), reorder with up/down buttons and removal each persist
 * immediately through their own routes, so they need a saved product
 * (`productId` is `null` on the create page: upload is shown disabled).
 */
export function ProductPhotos({
    productId,
    images,
}: {
    productId: number | null;
    images: readonly ProductImageData[];
}) {
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const photos = [...images].sort((a, b) => a.position - b.position);
    const canAdd = productId !== null && photos.length < maxPhotos;

    const visitOptions = {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onFinish: () => setBusy(false),
        onError: (errors: Record<string, string>) =>
            setError(
                errors.image ??
                    errors.alt ??
                    errors.ids ??
                    Object.values(errors)[0] ??
                    'Foto tidak dapat diproses.',
            ),
        onSuccess: () => setError(null),
    };

    const upload = (file: File | undefined) => {
        if (!file || productId === null) {
            return;
        }

        if (!acceptedTypes.includes(file.type)) {
            setError('Foto harus berformat JPG, PNG, atau WebP.');

            return;
        }

        if (file.size > maxPhotoBytes) {
            setError('Ukuran foto maksimal 5 MB.');

            return;
        }

        setError(null);
        router.post(store.url(productId), { image: file }, visitOptions);
    };

    const move = (index: number, delta: -1 | 1) => {
        if (productId === null) {
            return;
        }

        const ids = photos.map((photo) => photo.id);

        [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
        router.patch(reorder.url(productId), { ids }, visitOptions);
    };

    const remove = (image: ProductImageData) => {
        router.delete(destroy.url(image.id), visitOptions);
    };

    const controls = (index: number) => (
        <PhotoControls
            number={index + 1}
            isFirst={index === 0}
            isLast={index === photos.length - 1}
            busy={busy}
            onMove={(delta) => move(index, delta)}
            onRemove={() => remove(photos[index])}
        />
    );

    return (
        <AdminCard
            aria-labelledby="product-photos-title"
            className="max-lg:order-1"
        >
            <div className="flex items-baseline justify-between">
                <h2 id="product-photos-title" className="text-h3 text-content">
                    Foto bibit
                </h2>
                <span className="text-caption text-content-muted">
                    {photos.length} dari {maxPhotos}
                </span>
            </div>
            {photos.length > 0 ? (
                <>
                    <div className="relative mt-4">
                        <img
                            src={photos[0].url}
                            alt={photos[0].alt ?? 'Foto sampul bibit'}
                            className="h-41 w-full rounded-card object-cover lg:h-55"
                        />
                        <span className="absolute bottom-3 left-3 rounded-full bg-surface px-3 py-1 text-caption">
                            Sampul
                        </span>
                    </div>
                    {controls(0)}
                </>
            ) : null}
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.slice(1).map((photo, offset) => (
                    <li key={photo.id}>
                        <img
                            src={photo.url}
                            alt={photo.alt ?? `Foto ${offset + 2}`}
                            className="h-19 w-full rounded-control object-cover"
                        />
                        {controls(offset + 1)}
                    </li>
                ))}
                {photos.length < maxPhotos ? (
                    <li>
                        <button
                            type="button"
                            disabled={!canAdd || busy}
                            onClick={() => fileInput.current?.click()}
                            className="grid h-19 w-full cursor-pointer place-items-center rounded-control border border-dashed border-line bg-surface-alt text-caption text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus
                                aria-hidden="true"
                                className="size-5 max-lg:hidden"
                            />
                            <ResponsiveText mobile="+ Foto" desktop="Tambah" />
                        </button>
                    </li>
                ) : null}
            </ul>
            <input
                ref={fileInput}
                type="file"
                accept={acceptedTypes.join(',')}
                className="sr-only"
                tabIndex={-1}
                aria-label="Pilih foto bibit"
                onChange={(event) => {
                    upload(event.target.files?.[0]);
                    event.target.value = '';
                }}
            />
            {error ? (
                <p role="alert" className="mt-3 text-caption text-error">
                    {error}
                </p>
            ) : null}
            {productId === null ? (
                <p className="mt-3 text-caption text-content-muted">
                    Simpan bibit terlebih dahulu untuk menambah foto
                </p>
            ) : (
                <p className="mt-3 text-caption text-content-muted">
                    JPG, PNG, atau WebP, maks. 5 MB. Foto pertama jadi sampul.
                </p>
            )}
        </AdminCard>
    );
}
