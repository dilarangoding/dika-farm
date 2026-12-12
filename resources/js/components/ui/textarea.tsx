import type { ComponentProps } from 'react';
import { fieldClasses } from '@/components/ui/field-styles';
import { cn } from '@/lib/utils';

export type TextareaProps = ComponentProps<'textarea'>;

/** Native textarea sharing the Input field styling. Height follows `rows`. */
export function Textarea({ className, ...props }: TextareaProps) {
    return (
        <textarea
            className={cn(fieldClasses, 'resize-y py-3', className)}
            {...props}
        />
    );
}
