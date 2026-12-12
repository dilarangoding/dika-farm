import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/currency';

/**
 * Rupiah text field for the administrative forms: shows "Rp5.000", keeps only
 * the digits typed and reports the whole-number amount (0 when empty). No
 * rounding, decimals, minimum or maximum: those financial rules are not decided.
 */
export function MoneyInput({
    value,
    onValueChange,
    ...props
}: Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type'> & {
    value: number;
    onValueChange: (value: number) => void;
}) {
    return (
        <Input
            inputMode="numeric"
            placeholder="Rp0"
            value={value > 0 ? formatRupiah(value) : ''}
            onChange={(event) =>
                onValueChange(
                    Number(event.target.value.replace(/\D/g, '')) || 0,
                )
            }
            {...props}
        />
    );
}
