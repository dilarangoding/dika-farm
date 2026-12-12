import type { ReactNode } from 'react';

export type PlaygroundNavItem = { id: string; title: string };

/** Restrained development shell: header, section navigation, main area. Not a design specification. */
export function PlaygroundLayout({
    items,
    children,
}: {
    items: readonly PlaygroundNavItem[];
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-surface-alt">
            <header className="sticky top-0 z-30 border-b border-line bg-surface">
                <div className="flex h-14 items-center gap-3 px-4">
                    <span className="rounded-full bg-clay-light px-3 py-1 text-badge text-clay">
                        DEV ONLY
                    </span>
                    <h1 className="text-h3 text-content">
                        DikaFarm component playground
                    </h1>
                    <span className="hidden text-caption text-content-muted md:inline">
                        Local environment only · components are not
                        runtime-verified
                    </span>
                </div>
            </header>
            <div className="flex">
                <nav
                    aria-label="Playground sections"
                    className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-line bg-surface p-4 lg:block"
                >
                    <ul className="flex flex-col gap-1">
                        {items.map((item) => (
                            <li key={item.id}>
                                <a
                                    href={`#${item.id}`}
                                    className="block rounded-control px-3 py-2 text-body text-content hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-forest"
                                >
                                    {item.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <main className="min-w-0 flex-1 px-4 pb-24 lg:px-8">
                    <nav
                        aria-label="Playground sections (small screens)"
                        className="py-4 lg:hidden"
                    >
                        <ul className="flex flex-wrap gap-2">
                            {items.map((item) => (
                                <li key={item.id}>
                                    <a
                                        href={`#${item.id}`}
                                        className="rounded-full border border-line bg-surface px-3 py-1 text-caption text-content"
                                    >
                                        {item.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    {children}
                </main>
            </div>
        </div>
    );
}
