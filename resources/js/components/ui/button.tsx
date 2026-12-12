import type { ComponentProps } from 'react';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';

export type ButtonProps = ComponentProps<'button'> & {
    variant?: ButtonVariant;
};

/**
 * Native button. Icons are passed as children (before or after the label);
 * `type` defaults to "button" so it never submits a form by accident.
 */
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
