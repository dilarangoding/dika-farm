import type { ComponentProps } from 'react';
import { fieldClasses } from '@/components/ui/field-styles';
import { cn } from '@/lib/utils';

export type InputProps = ComponentProps<'input'>;

export function Input({ className, ...props }: InputProps) {
    return <input className={cn(fieldClasses, 'h-12', className)} {...props} />;
}
