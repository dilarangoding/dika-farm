import type { ComponentProps } from 'react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

export type SegmentedControlOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

export type SegmentedControlProps = Omit<
    ComponentProps<'div'>,
    'onChange' | 'children' | 'role'
> & {
    options: readonly SegmentedControlOption[];
    value: string;
    onChange: (value: string) => void;

    name?: string;
    disabled?: boolean;
};

export function SegmentedControl({
    options,
    value,
    onChange,
    name,
    disabled = false,
    className,
    ...props
}: SegmentedControlProps) {
    const generatedName = useId();
    const groupName = name ?? generatedName;

    return (
        <div
            role="radiogroup"
            className={cn(
                'inline-flex max-w-full gap-1 rounded-control bg-surface-soft p-1',
                className,
            )}
            {...props}
        >
            {options.map((option) => (
                <label
                    key={option.value}
                    className="inline-flex h-9.5 cursor-pointer items-center justify-center rounded-control px-4 text-label font-medium whitespace-nowrap text-content-muted has-checked:bg-primary has-checked:font-semibold has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest has-disabled:cursor-not-allowed has-disabled:opacity-50"
                >
                    <input
                        type="radio"
                        name={groupName}
                        value={option.value}
                        checked={option.value === value}
                        disabled={disabled || option.disabled}
                        onChange={() => onChange(option.value)}
                        className="sr-only"
                    />
                    {option.label}
                </label>
            ))}
        </div>
    );
}
