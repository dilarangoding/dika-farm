import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export { FormField as AdminField } from '@/components/ui/form-field';

export function AdminToggleRow({
    id,
    title,
    description,
    checked,
    onCheckedChange,
    disabled,
    className,
}: {
    id: string;
    title: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn('flex items-center justify-between gap-4', className)}
        >
            <div>
                <label htmlFor={id} className="block text-label text-content">
                    {title}
                </label>
                {description ? (
                    <p className="text-caption text-content-muted">
                        {description}
                    </p>
                ) : null}
            </div>
            <Switch
                id={id}
                checked={checked}
                disabled={disabled}
                onChange={(event) => onCheckedChange(event.target.checked)}
            />
        </div>
    );
}
