import type { ReactNode } from 'react';
import { AdminBottomNav } from '@/components/admin/admin-bottom-nav';
import { NavigationGuard } from '@/components/dev/showcase-section';
import {
    AdminMobileHeadersFixture,
    bottomItems,
    StatCardsFixture,
} from '@/components/dev/showcases/admin';
import { PublicLayoutPreview } from '@/components/dev/showcases/public-layout';
import { DateRangeNarrowFixture } from '@/components/dev/showcases/date-and-overlays';
import {
    CardsFixture,
    FooterFixture,
    floatingEmbeds,
    HeaderFixture,
} from '@/components/dev/showcases/public';

/**
 * Content of the `?only=<id>` iframe previews (real viewport behavior).
 * Not listed in the navigation.
 */
export function renderEmbed(id: string): ReactNode {
    const floating = floatingEmbeds();

    switch (id) {
        case 'header':
            return (
                <NavigationGuard>
                    <HeaderFixture />
                    <div className="p-4 text-caption text-content-muted">
                        Placeholder page content below the header.
                    </div>
                </NavigationGuard>
            );
        case 'footer':
            return (
                <NavigationGuard>
                    <div className="h-24 p-4 text-caption text-content-muted">
                        Placeholder page content
                    </div>
                    <FooterFixture />
                </NavigationGuard>
            );
        case 'cards':
            return (
                <NavigationGuard>
                    <CardsFixture />
                </NavigationGuard>
            );
        case 'floating-single':
            return (
                <NavigationGuard placement="before">
                    <div className="h-[200vh] p-4 text-caption text-content-muted">
                        Scroll: the button stays fixed.{floating.single}
                    </div>
                </NavigationGuard>
            );
        case 'floating-multi':
            return (
                <NavigationGuard placement="before">
                    <div className="h-[200vh] p-4 text-caption text-content-muted">
                        Tap the button to open the chooser.{floating.multi}
                    </div>
                </NavigationGuard>
            );
        case 'floating-none':
            return (
                <NavigationGuard placement="before">
                    <div className="p-4 text-caption text-content-muted">
                        No valid contact: the button stays visible but disabled.
                        {floating.none}
                    </div>
                </NavigationGuard>
            );
        case 'public-layout-short':
            return <PublicLayoutPreview variant="short" />;
        case 'public-layout-unavailable':
            return <PublicLayoutPreview variant="short" unavailable />;
        case 'date-range-narrow':
            return <DateRangeNarrowFixture />;
        case 'public-layout-long':
            return <PublicLayoutPreview variant="long" />;
        case 'admin-nav':
            return (
                <NavigationGuard>
                    <div className="h-48 p-4 text-caption text-content-muted">
                        Placeholder content
                    </div>
                    <AdminBottomNav items={bottomItems} />
                </NavigationGuard>
            );
        case 'admin-mobile-headers':
            return (
                <NavigationGuard>
                    <AdminMobileHeadersFixture />
                </NavigationGuard>
            );
        case 'stat-cards':
            return <StatCardsFixture />;
        default:
            return null;
    }
}
