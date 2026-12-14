import * as TabsPrimitive from '@radix-ui/react-tabs';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Tabs(props: ComponentProps<typeof TabsPrimitive.Root>) {
    return <TabsPrimitive.Root {...props} />;
}

export function TabsList({
    className,
    ...props
}: ComponentProps<typeof TabsPrimitive.List>) {
    return (
        <TabsPrimitive.List
            className={cn('flex border-b border-line', className)}
            {...props}
        />
    );
}

export function TabsTrigger({
    className,
    ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            className={cn(
                '-mb-px flex h-11 flex-1 cursor-pointer items-center justify-center border-b-2 border-transparent px-4 text-body whitespace-nowrap text-content-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50 data-[state=active]:border-forest data-[state=active]:font-semibold data-[state=active]:text-forest',
                className,
            )}
            {...props}
        />
    );
}

export function TabsContent({
    className,
    ...props
}: ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            className={cn(
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                className,
            )}
            {...props}
        />
    );
}
