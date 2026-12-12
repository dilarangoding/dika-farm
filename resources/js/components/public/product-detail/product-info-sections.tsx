import { specificationRows } from '@/components/public/product-detail/product-detail-content';
import type { ProductDetailData } from '@/types/domain';

/** Cream band: "Spesifikasi" (white card with label/value rows) and "Deskripsi", two 588 px columns. */
export function ProductInfoSections({
    product,
}: {
    product: ProductDetailData;
}) {
    const specifications = specificationRows(product);

    return (
        <div className="bg-surface-alt">
            <div className="layout-container grid grid-cols-1 gap-6 py-8 lg:grid-cols-2">
                <section aria-labelledby="product-specs-title">
                    <h2
                        id="product-specs-title"
                        className="text-section-mobile text-content lg:text-h2"
                    >
                        Spesifikasi
                    </h2>
                    {specifications.length > 0 ? (
                        <dl className="mt-3 rounded-card bg-surface px-4 py-1">
                            {specifications.map((row) => (
                                <div
                                    key={row.label}
                                    className="flex gap-4 border-b border-line py-3.25 last:border-b-0"
                                >
                                    <dt className="w-27.5 shrink-0 text-body text-content-muted">
                                        {row.label}
                                    </dt>
                                    <dd className="text-label text-content">
                                        {row.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    ) : (
                        <p className="mt-3 rounded-card bg-surface px-4 py-3.25 text-body text-content-muted">
                            Spesifikasi belum tersedia.
                        </p>
                    )}
                </section>
                <section aria-labelledby="product-description-title">
                    <h2
                        id="product-description-title"
                        className="text-section-mobile text-content lg:text-h2"
                    >
                        Deskripsi
                    </h2>
                    <div className="mt-3 flex flex-col gap-5 text-body text-content-muted">
                        {product.description.length > 0 ? (
                            product.description.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))
                        ) : (
                            <p>Deskripsi belum tersedia.</p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
