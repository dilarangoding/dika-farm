import { cn } from '@/lib/utils';

export type StepItemProps = {

    number: number | string;
    title: string;
    description: string;
    className?: string;
};

export function StepItem({
    number,
    title,
    description,
    className,
}: StepItemProps) {
    return (
        <div className={cn('flex items-start gap-3', className)}>
            <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-soft text-label text-forest"
            >
                {number}
            </span>
            <div className="flex flex-col gap-1">
                <span className="text-h3 text-content">{title}</span>
                <span className="text-body text-content-muted">
                    {description}
                </span>
            </div>
        </div>
    );
}
