import { ArrowRight } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import { LinkAction } from '@/components/public/link-action';
import { Input } from '@/components/ui/input';
import { stock } from '@/routes/admin/store';

const sizeFields = [
    { key: 'length_cm', id: 'product-length', label: 'Panjang (cm)' },
    { key: 'width_cm', id: 'product-width', label: 'Lebar (cm)' },
    { key: 'height_cm', id: 'product-package-height', label: 'Tinggi (cm)' },
] as const;

type ShippingField = 'weight_grams' | (typeof sizeFields)[number]['key'];

/** Weight and size of one polybag, used for shipping rates. */
export function ProductShippingCard({
    values,
    errors,
    onChange,
}: {
    values: Record<ShippingField, string>;
    errors: Partial<Record<ShippingField, string>>;
    onChange: (field: ShippingField, value: string) => void;
}) {
    return (
        <AdminCard
            aria-labelledby="product-shipping-title"
            className="max-lg:order-3"
        >
            <h2 id="product-shipping-title" className="text-h3 text-content">
                Pengiriman
            </h2>
            <AdminField
                className="mt-4 md:max-w-xs"
                id="product-weight"
                label="Berat per polybag (gram)"
                helper="Wajib supaya bibit bisa dikirim."
                error={errors.weight_grams}
            >
                <Input
                    id="product-weight"
                    inputMode="numeric"
                    value={values.weight_grams}
                    onChange={(event) =>
                        onChange('weight_grams', event.target.value)
                    }
                    aria-invalid={Boolean(errors.weight_grams)}
                />
            </AdminField>
            <div className="mt-4 grid grid-cols-3 gap-3">
                {sizeFields.map((field) => (
                    <AdminField
                        key={field.id}
                        id={field.id}
                        label={field.label}
                        error={errors[field.key]}
                    >
                        <Input
                            id={field.id}
                            inputMode="numeric"
                            value={values[field.key]}
                            onChange={(event) =>
                                onChange(field.key, event.target.value)
                            }
                            aria-invalid={Boolean(errors[field.key])}
                        />
                    </AdminField>
                ))}
            </div>
            <p className="mt-2 text-caption text-content-muted">
                Ukuran opsional.
            </p>
        </AdminCard>
    );
}

/** Stock is read-only here: it only changes on the Stok page or through transactions. */
export function ProductStockCard({
    quantity,
    unit,
}: {
    quantity: number;
    unit: string;
}) {
    return (
        <AdminCard
            aria-labelledby="product-stock-title"
            className="max-lg:order-3"
        >
            <h2 id="product-stock-title" className="text-h3 text-content">
                Stok
            </h2>
            <p className="mt-4 flex justify-between gap-4">
                <span className="text-body text-content-muted">
                    Stok saat ini
                </span>
                <span className="text-label text-content">
                    {quantity.toLocaleString('id-ID')} {unit}
                </span>
            </p>
            <LinkAction href={stock().url} variant="link" className="mt-2 h-11">
                Atur di halaman Stok
                <ArrowRight aria-hidden="true" className="size-5" />
            </LinkAction>
        </AdminCard>
    );
}
