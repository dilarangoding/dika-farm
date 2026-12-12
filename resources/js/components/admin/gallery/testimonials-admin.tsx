import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroyTestimonial,
    reorderTestimonials,
    updateTestimonial,
} from '@/actions/App/Http/Controllers/Admin/GalleryController';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { DeleteConfirmModal } from '@/components/admin/delete-confirm-modal';
import { mobileTextAction } from '@/components/admin/gallery/gallery-admin';
import type { AdminTestimonial } from '@/components/admin/gallery/gallery-types';
import { RowActions } from '@/components/admin/gallery/row-actions';
import { TestimonialDialog } from '@/components/admin/gallery/testimonial-dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

type TestimonialDialogState = { testimonial: AdminTestimonial | null } | null;

/** Avatar initials: the first letters of the first two words of the name. */
function initialsOf(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');
}

/**
 * "Testimoni" card (380 px): avatar initials, name, descriptor, quote and a
 * visibility switch per testimonial (persisted immediately), plus move up /
 * move down (saved through the reorder route), edit and delete (confirmation
 * Modal). "Tambah" opens the add Modal; the count line is derived.
 */
export function TestimonialsCard({
    testimonials,
}: {
    testimonials: readonly AdminTestimonial[];
}) {
    const [dialog, setDialog] = useState<TestimonialDialogState>(null);
    const [deleting, setDeleting] = useState<AdminTestimonial | null>(null);
    const [busy, setBusy] = useState(false);
    const shown = testimonials.filter((item) => item.isVisible).length;

    const requestOptions = {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onFinish: () => setBusy(false),
    };

    const move = (index: number, delta: -1 | 1) => {
        const ids = testimonials.map((item) => item.id);

        [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
        router.patch(reorderTestimonials().url, { ids }, requestOptions);
    };

    const toggleVisible = (item: AdminTestimonial, isVisible: boolean) => {
        router.put(
            updateTestimonial.url(item.id),
            {
                name: item.name,
                descriptor: item.descriptor,
                quote: item.quote,
                is_visible: isVisible,
            },
            requestOptions,
        );
    };

    const confirmDelete = () => {
        if (deleting) {
            router.delete(destroyTestimonial.url(deleting.id), {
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
            aria-labelledby="testimonials-title"
            className="w-full shrink-0 lg:w-95"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2
                        id="testimonials-title"
                        className="text-h3 text-content"
                    >
                        Testimoni
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        {shown} dari {testimonials.length} tampil
                    </p>
                </div>
                <Button
                    variant="outline"
                    className={mobileTextAction}
                    onClick={() => setDialog({ testimonial: null })}
                >
                    <ResponsiveText mobile="+ Tambah" desktop="Tambah" />
                </Button>
            </div>
            {testimonials.length > 0 ? (
                <ul className="mt-4 divide-y divide-line">
                    {testimonials.map((item, index) => (
                        <li
                            key={item.id}
                            className="flex gap-3 py-4 first:pt-0 last:pb-0"
                        >
                            <span
                                aria-hidden="true"
                                className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft text-label text-forest"
                            >
                                {initialsOf(item.name)}
                            </span>
                            <div className="min-w-0">
                                <p>
                                    <span className="text-label text-content">
                                        {item.name}
                                    </span>
                                    {item.descriptor ? (
                                        <span className="text-caption text-content-muted">
                                            {' '}
                                            · {item.descriptor}
                                        </span>
                                    ) : null}
                                </p>
                                <blockquote className="mt-1 text-body text-content">
                                    “{item.quote}”
                                </blockquote>
                                <label className="mt-2 flex items-center gap-2 text-caption text-content-muted">
                                    <Switch
                                        aria-label={`Tampil di website: ${item.name}`}
                                        checked={item.isVisible}
                                        disabled={busy}
                                        onChange={(event) =>
                                            toggleVisible(
                                                item,
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    {item.isVisible
                                        ? 'Tampil di website'
                                        : 'Disembunyikan'}
                                </label>
                                <RowActions
                                    subject={`testimoni ${item.name}`}
                                    isFirst={index === 0}
                                    isLast={index === testimonials.length - 1}
                                    busy={busy}
                                    onMove={(delta) => move(index, delta)}
                                    onEdit={() =>
                                        setDialog({ testimonial: item })
                                    }
                                    onDelete={() => setDeleting(item)}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-body text-content-muted">
                    Belum ada testimoni.
                </p>
            )}
            {dialog ? (
                <TestimonialDialog
                    key={dialog.testimonial?.id ?? 'new'}
                    testimonial={dialog.testimonial}
                    onClose={() => setDialog(null)}
                />
            ) : null}
            {deleting ? (
                <DeleteConfirmModal
                    title="Hapus testimoni ini?"
                    description={`Testimoni dari ${deleting.name} akan hilang dari website.`}
                    confirmLabel="Hapus testimoni"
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
