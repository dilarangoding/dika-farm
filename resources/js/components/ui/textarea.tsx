import type { ComponentProps } from 'react';
import { fieldClasses } from '@/components/ui/field-styles';
import { cn } from '@/lib/utils';

export type TextareaProps = ComponentProps<'textarea'>;

export function Textarea({ className, ...props }: TextareaProps) {
    return (
        <textarea
            className={cn(fieldClasses, 'resize-y py-3', className)}
            {...props}
        />
    );
}
