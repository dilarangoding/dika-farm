import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'>;

/**
 * Native checkbox exposed as `role="switch"`: controlled (`checked` +
 * `onChange`) or uncontrolled (`defaultChecked`), submitted with forms via
 * `name`, toggled with Space, disabled natively. Give it an accessible name
 * with `aria-label`, `aria-labelledby` or a wrapping/associated `<label>`.
 * Track 36x20, knob 16 with 2px inset (Sakelar · Interaktif).
 */
export function Switch({ className, ...props }: SwitchProps) {
    return (
        <input
            type="checkbox"
            role="switch"
            className={cn(
                'relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-line before:absolute before:top-0.5 before:left-0.5 before:size-4 before:rounded-full before:bg-surface checked:bg-primary checked:before:translate-x-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}
