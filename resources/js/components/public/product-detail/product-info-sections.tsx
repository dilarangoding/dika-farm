import type { ProductDetailContent } from '@/components/public/product-detail/product-detail-content';

/** Cream band: "Spesifikasi" (white card with label/value rows) and "Deskripsi", two 588 px columns. */
export function ProductInfoSections({ detail }: { detail: ProductDetailContent }) {
    return (
        <div className="bg-surface-alt">
            <div className="layout-container grid grid-cols-1 gap-6 py-8 lg:grid-cols-2">
                <section aria-labelledby="product-specs-title">
                    <h2 id="product-specs-title" className="text-section-mobile text-content lg:text-h2">Spesifikasi</h2>
                    <dl className="mt-3 rounded-card bg-surface px-4 py-1">
                        {detail.specifications.map((row) => (
                            <div key={row.label} className="flex gap-4 border-b border-line py-3.25 last:border-b-0">
                                <dt className="w-27.5 shrink-0 text-body text-content-muted">{row.label}</dt>
                                <dd className="text-label text-content">{row.value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
                <section aria-labelledby="product-description-title">
                    <h2 id="product-description-title" className="text-section-mobile text-content lg:text-h2">Deskripsi</h2>
                    <div className="mt-3 flex flex-col gap-5 text-body text-content-muted">
                        {detail.description.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
