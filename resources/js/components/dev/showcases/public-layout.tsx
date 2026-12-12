import {
    devLayoutCurrentPath,
    devLayoutNavigation,
    devLayoutSite,
    devLayoutSiteUnavailable,
} from '@/components/dev/fixtures';
import {
    Example,
    NavigationGuard,
    ShowcaseSection,
    ViewportFrame,
} from '@/components/dev/showcase-section';
import { PublicLayout } from '@/layouts/public-layout';

/** Neutral page content: a contained section and a full-width band, plus filler for the long variant. */
function LayoutPreviewContent({ variant }: { variant: 'short' | 'long' }) {
    return (
        <>
            <section className="layout-container py-8">
                <p className="text-overline text-content-muted">
                    Contained section (fixture)
                </p>
                <p className="mt-2 text-body text-content">
                    Inside `layout-container`: 1200 px content, aligned with the
                    header and footer content edges.
                </p>
            </section>
            <section className="bg-surface-alt py-8">
                <div className="layout-container">
                    <p className="text-overline text-content-muted">
                        Full-width section (fixture)
                    </p>
                    <p className="mt-2 text-body text-content">
                        The Cream band spans the whole viewport; only its
                        content is contained.
                    </p>
                </div>
            </section>
            {variant === 'long'
                ? Array.from({ length: 8 }, (_, index) => (
                      <section
                          key={index}
                          className={
                              index % 2 === 0
                                  ? 'layout-container py-12'
                                  : 'bg-surface-alt py-12'
                          }
                      >
                          <div
                              className={
                                  index % 2 === 0
                                      ? undefined
                                      : 'layout-container'
                              }
                          >
                              <p className="text-body text-content-muted">{`Filler section ${index + 1} (fixture): long content to check document flow, the footer position and the fixed floating button.`}</p>
                          </div>
                      </section>
                  ))
                : null}
        </>
    );
}

/** Embed content: the real PublicLayout with fixture configuration. Navigation is blocked by the guard. */
export function PublicLayoutPreview({
    variant,
    unavailable = false,
}: {
    variant: 'short' | 'long';
    unavailable?: boolean;
}) {
    return (
        <NavigationGuard placement="before">
            <PublicLayout
                navigation={devLayoutNavigation}
                site={unavailable ? devLayoutSiteUnavailable : devLayoutSite}
                currentPath={devLayoutCurrentPath}
            >
                <LayoutPreviewContent variant={variant} />
            </PublicLayout>
        </NavigationGuard>
    );
}

export function PublicLayoutShowcase() {
    return (
        <ShowcaseSection
            id="phase5a"
            title="Phase 5A PublicLayout"
            reference="layouts/public-layout.tsx · config/public-navigation.ts · config/public-site.ts · all public desktop finals. Content is neutral fixture data; links are blocked."
        >
            <Example
                title="PublicLayout — short page"
                notes="Real viewport frames (the layout uses viewport breakpoints). Check: header (81 px ≥1024, 63 px below), 'Katalog Bibit' active (nested fixture path), main content, footer pinned to the bottom of a short page, floating button bottom right opening a two-contact chooser. Full-size view: open /dev/components?only=public-layout-short directly in a tab."
                code={`Page.layout = (page) => <PublicLayout>{page}</PublicLayout>;`}
            >
                <ViewportFrame
                    embedId="public-layout-short"
                    height={760}
                    initialWidth={1440}
                />
            </Example>
            <Example
                title="PublicLayout — no verified destination (Phase 8.1)"
                notes="Production state while contacts are unconfirmed: the header shows the tagline, the footer shows all five groups and both social icons, the header 'Chat WhatsApp' button and the floating button are visible but disabled (accessible name 'Chat WhatsApp (belum tersedia)'), nothing navigates. Fake fixture values only. Direct URL: /dev/components?only=public-layout-unavailable"
            >
                <ViewportFrame
                    embedId="public-layout-unavailable"
                    height={760}
                    initialWidth={1440}
                />
            </Example>
            <Example
                title="PublicLayout — long page"
                notes="Scroll inside the frame: the header scrolls away (not sticky), the floating button stays fixed, the footer follows the content, no horizontal scrollbar at any width. Direct URL: /dev/components?only=public-layout-long"
            >
                <ViewportFrame
                    embedId="public-layout-long"
                    height={760}
                    initialWidth={1440}
                />
            </Example>
        </ShowcaseSection>
    );
}
