import { Minus, Plus } from 'lucide-react';
import type { ChangeEvent, ComponentProps, KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

export type QuantityStepperProps = Omit<
    ComponentProps<'div'>,
    'onChange' | 'children' | 'defaultValue'
> & {
    value: number;
    onChange: (value: number) => void;
    /** Technical defaults only, not business rules: min 0, no max (`null`/omitted = unbounded), step 1. */
    min?: number;
    max?: number | null;
    step?: number;
    disabled?: boolean;
    /**
     * `round` (default): 44 px circular buttons (Stepper · Jumlah Bibit.pdf).
     * `square`: 48 px rounded-square buttons and a 48 px field with an 8 px gap
     * (the Formulir Pemesanan finals, desktop and mobile). Behavior is identical.
     */
    variant?: 'round' | 'square';
    /** Field attributes (the value is submitted with forms when `name` is set). */
    id?: string;
    name?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    decrementLabel?: string;
    incrementLabel?: string;
};

const buttonClasses =
    'grid shrink-0 cursor-pointer place-items-center bg-surface-soft text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Controlled numeric stepper: decrement button, editable value field,
 * increment button (Stepper · Jumlah Bibit). Label and helper text are composed
 * by the consumer around it. The component never changes `value` by itself:
 * a button press calls `onChange` with the value moved by `step` and kept
 * within [min, max]; a button is disabled at its boundary. Typing into the
 * field calls `onChange` with the typed number UNCLAMPED (an emptied field
 * reports `NaN`, shown as an empty field), so the consumer validates the
 * value and shows its own error; ArrowUp/ArrowDown on the field step the
 * value like the buttons.
 * Invalid configuration (min > max, or a non-positive/non-finite step) disables
 * both buttons and keyboard stepping; the value is still displayed.
 */
export function QuantityStepper({
    value,
    onChange,
    min = 0,
    max: maxProp = null,
    step = 1,
    disabled = false,
    variant = 'round',
    id,
    name,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-invalid': ariaInvalid,
    decrementLabel = 'Kurangi',
    incrementLabel = 'Tambah',
    className,
    ...props
}: QuantityStepperProps) {
    const max = maxProp ?? Number.POSITIVE_INFINITY;
    const isConfigValid =
        !Number.isNaN(min) &&
        !Number.isNaN(max) &&
        min <= max &&
        Number.isFinite(step) &&
        step > 0;
    const square = variant === 'square';
    const buttonShape = square
        ? 'size-12 rounded-control'
        : 'size-11 rounded-full';
    const isEmpty = Number.isNaN(value);
    const canDecrement = !disabled && isConfigValid && !isEmpty && value > min;
    const canIncrement = !disabled && isConfigValid && (isEmpty || value < max);

    const clamp = (next: number) => Math.min(max, Math.max(min, next));
    const decrement = () => {
        if (canDecrement) {
            onChange(clamp(value - step));
        }
    };
    const increment = () => {
        if (canIncrement) {
            onChange(isEmpty ? clamp(min) : clamp(value + step));
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const raw = event.target.value;

        onChange(raw.trim() === '' ? Number.NaN : Number(raw));
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            increment();
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            decrement();
        }
    };

    return (
        <div
            className={cn(
                'flex items-center',
                square ? 'gap-2' : 'gap-3',
                className,
            )}
            {...props}
        >
            <button
                type="button"
                aria-label={decrementLabel}
                disabled={!canDecrement}
                onClick={decrement}
                className={cn(buttonClasses, buttonShape)}
            >
                <Minus className="size-4" aria-hidden="true" />
            </button>
            <input
                type="number"
                inputMode="numeric"
                id={id}
                name={name}
                value={isEmpty ? '' : value}
                onChange={handleChange}
                min={Number.isFinite(min) ? min : undefined}
                max={Number.isFinite(max) ? max : undefined}
                step={isConfigValid ? step : undefined}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledby}
                aria-describedby={ariaDescribedby}
                aria-invalid={ariaInvalid}
                onKeyDown={handleKeyDown}
                className={cn(
                    'min-w-0 flex-1 [appearance:textfield] rounded-control border border-line bg-surface px-4 text-center text-h3 font-bold text-content focus-visible:border-forest focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                    square ? 'h-12' : 'h-11',
                )}
            />
            <button
                type="button"
                aria-label={incrementLabel}
                disabled={!canIncrement}
                onClick={increment}
                className={cn(buttonClasses, buttonShape)}
            >
                <Plus className="size-4" aria-hidden="true" />
            </button>
        </div>
    );
}
