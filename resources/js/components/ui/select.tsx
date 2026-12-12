import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { triggerClasses } from '@/components/ui/trigger-styles';

export type SelectOption = {
    /** Must not be an empty string (Radix reserves it for clearing). */
    value: string;
    label: string;
    disabled?: boolean;
};

export type SelectProps = {
    options: readonly SelectOption[];
    /** Controlled value; use `defaultValue` for uncontrolled usage. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    /** Optional leading icon in the trigger (e.g. a calendar). */
    icon?: ReactNode;
    /** Trailing chevron; defaults to true. Hide it only where a design shows a chevron-less trigger (Katalog "Status" filter). */
    showChevron?: boolean;
    /** Submitted with native forms (Radix renders a hidden native select). */
    name?: string;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    className?: string;
};

/**
 * Value selector on Radix Select (a listbox, not an action menu). Opens with
 * click/Enter/Space/arrows, typeahead, Escape closes, outside click dismisses,
 * the panel matches the trigger width and flips at viewport edges.
 * Options come from the consumer.
 */
export function Select({
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    icon,
    showChevron = true,
    name,
    required,
    disabled,
    id,
    className,
    ...ariaProps
}: SelectProps) {
    return (
        <SelectPrimitive.Root
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            name={name}
            required={required}
            disabled={disabled}
        >
            <SelectPrimitive.Trigger
                id={id}
                className={cn(
                    triggerClasses,
                    'group data-[placeholder]:text-content-muted',
                    className,
                )}
                {...ariaProps}
            >
                {icon}
                <span className="min-w-0 flex-1 truncate">
                    <SelectPrimitive.Value placeholder={placeholder} />
                </span>
                {showChevron ? (
                    <SelectPrimitive.Icon asChild>
                        <ChevronDown
                            aria-hidden="true"
                            className="group-data-[state=open]:rotate-180"
                        />
                    </SelectPrimitive.Icon>
                ) : null}
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    position="popper"
                    sideOffset={6}
                    collisionPadding={16}
                    className="z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-y-auto rounded-control border border-line bg-surface p-1.5 shadow-card"
                >
                    <SelectPrimitive.Viewport className="flex flex-col gap-0.5">
                        {options.map((option) => (
                            <SelectPrimitive.Item
                                key={option.value}
                                value={option.value}
                                disabled={option.disabled}
                                className="flex h-10.5 cursor-pointer items-center gap-3 rounded-thumb px-3 text-body text-content outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-surface-alt data-[state=checked]:bg-surface-soft"
                            >
                                <SelectPrimitive.ItemText>
                                    {option.label}
                                </SelectPrimitive.ItemText>
                                <SelectPrimitive.ItemIndicator className="ml-auto">
                                    <Check aria-hidden="true" />
                                </SelectPrimitive.ItemIndicator>
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
    );
}
