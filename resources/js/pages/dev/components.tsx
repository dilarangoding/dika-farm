import { Head, usePage } from '@inertiajs/react';
import { renderEmbed } from '@/components/dev/embeds';
import { PlaygroundLayout } from '@/components/dev/playground-layout';
import { AdminShowcase } from '@/components/dev/showcases/admin';
import { DateAndOverlaysShowcase } from '@/components/dev/showcases/date-and-overlays';
import { FoundationShowcase } from '@/components/dev/showcases/foundation';
import { FoundationalShowcase } from '@/components/dev/showcases/foundational';
import { InteractiveControlsShowcase } from '@/components/dev/showcases/interactive-controls';
import { PublicLayoutShowcase } from '@/components/dev/showcases/public-layout';
import { PublicShowcase } from '@/components/dev/showcases/public';
import { SharedShowcase } from '@/components/dev/showcases/shared';
import { VerificationSection } from '@/components/dev/showcases/verification';

const sections = [
    { id: 'foundation', title: 'Design foundation' },
    { id: 'c01', title: 'C-01 Foundational (+ Callout)' },
    { id: 'c02', title: 'C-02 Interactive controls' },
    { id: 'c03', title: 'C-03 Dates and overlays' },
    { id: 'c04', title: 'C-04 Shared' },
    { id: 'c05', title: 'C-05 Public' },
    { id: 'phase5a', title: 'Phase 5A PublicLayout' },
    { id: 'c06', title: 'C-06 Administrative' },
    { id: 'verification', title: 'Verification backlog' },
];

/**
 * Development-only component playground (route /dev/components, registered
 * only in the local environment). `?only=<id>` renders one embed without the
 * playground chrome; it is used by the iframe viewport previews.
 */
export default function Components() {
    const { url } = usePage();
    const only = new URLSearchParams(url.split('?')[1] ?? '').get('only');

    if (only) {
        return (
            <>
                <Head title={`Embed ${only}`} />
                {renderEmbed(only)}
            </>
        );
    }

    return (
        <>
            <Head title="Component playground" />
            <PlaygroundLayout items={sections}>
                <FoundationShowcase />
                <FoundationalShowcase />
                <InteractiveControlsShowcase />
                <DateAndOverlaysShowcase />
                <SharedShowcase />
                <PublicShowcase />
                <PublicLayoutShowcase />
                <AdminShowcase />
                <VerificationSection />
            </PlaygroundLayout>
        </>
    );
}
