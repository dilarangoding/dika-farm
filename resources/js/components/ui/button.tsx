import type { ComponentProps } from 'react';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';

export type ButtonProps = ComponentProps<'button'> & {
    variant?: ButtonVariant;
};

export function Button({
    variant = 'primary',
    type = 'button',
    className,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={buttonClassName(variant, className)}
            {...props}
        />
    );
}
