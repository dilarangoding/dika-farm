import type { ComponentProps } from 'react';
import { fieldClasses } from '@/components/ui/field-styles';
import { cn } from '@/lib/utils';

export type InputProps = ComponentProps<'input'>;

/**
 * Native input. Invalid state is the native `aria-invalid` attribute, e.g.
 * `aria-invalid={Boolean(errors.name)}`; it works controlled or uncontrolled.
 * Compose label, helper and error text next to it (see docs/COMPONENTS.md).
 */
export function Input({ className, ...props }: InputProps) {
    return <input className={cn(fieldClasses, 'h-12', className)} {...props} />;
}
