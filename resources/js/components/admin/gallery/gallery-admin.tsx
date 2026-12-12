import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { adminGalleryPhotos, adminTestimonials } from '@/components/admin/gallery/gallery-content';
import { samplePhoto } from '@/components/public/sample-products';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

/** Disabled action: the outline button from `lg`, a text action ("Unggah", "+ Tambah") on mobile, as in the final. */
const mobileTextAction = 'disabled:opacity-80 max-lg:h-11 max-lg:border-0 max-lg:bg-transparent max-lg:px-2 max-lg:text-forest';

/** "Galeri foto" card: 3-column grid of photos with captions. Reordering (the final says "seret untuk mengubah urutan") and uploading are not implemented: they need drag-and-drop and file storage, so "Unggah foto" is disabled. */
export function GalleryPhotosCard() {
    return (
        <AdminCard aria-labelledby="gallery-photos-title" className="min-w-0 flex-1 w-full">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 id="gallery-photos-title" className="text-h3 text-content">Galeri foto</h2>
                    <p className="mt-1 text-caption text-content-muted">{adminGalleryPhotos.length} foto · <ResponsiveText mobile="geser untuk mengurutkan" desktop="seret untuk mengubah urutan" /></p>
                </div>
                <Button variant="outline" disabled className={mobileTextAction}><ResponsiveText mobile="Unggah" desktop="Unggah foto" /></Button>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3">
                {adminGalleryPhotos.map((caption) => (
                    <li key={caption}>
                        <img src={samplePhoto} alt="" className="h-23 w-full rounded-card object-cover lg:h-30" />
                        <p className="mt-2 text-caption text-content">{caption}</p>
                    </li>
                ))}
            </ul>
        </AdminCard>
    );
}

/** "Testimoni" card (380 px): avatar initials, name, city, quote and a visibility switch per testimonial (local state; the count line is derived). "Tambah" is disabled: no creation form is drawn. */
export function TestimonialsCard() {
    const [visible, setVisible] = useState<Record<string, boolean>>(() => Object.fromEntries(adminTestimonials.map((item) => [item.id, item.visible])));
    const shown = adminTestimonials.filter((item) => visible[item.id]).length;

    return (
        <AdminCard aria-labelledby="testimonials-title" className="w-full shrink-0 lg:w-95">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 id="testimonials-title" className="text-h3 text-content">Testimoni</h2>
                    <p className="mt-1 text-caption text-content-muted">{shown} dari {adminTestimonials.length} tampil</p>
                </div>
                <Button variant="outline" disabled className={mobileTextAction}><ResponsiveText mobile="+ Tambah" desktop="Tambah" /></Button>
            </div>
            <ul className="mt-4 divide-y divide-line">
                {adminTestimonials.map((item) => (
                    <li key={item.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft text-label text-forest">{item.initials}</span>
                        <div className="min-w-0">
                            <p><span className="text-label text-content">{item.name}</span> <span className="text-caption text-content-muted">· {item.city}</span></p>
                            <blockquote className="mt-1 text-body text-content">“{item.quote}”</blockquote>
                            <label className="mt-2 flex items-center gap-2 text-caption text-content-muted">
                                <Switch aria-label={`Tampil di website: ${item.name}`} checked={visible[item.id]} onChange={(event) => setVisible((current) => ({ ...current, [item.id]: event.target.checked }))} />
                                {visible[item.id] ? 'Tampil di website' : 'Disembunyikan'}
                            </label>
                        </div>
                    </li>
                ))}
            </ul>
        </AdminCard>
    );
}
