import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/currency';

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
