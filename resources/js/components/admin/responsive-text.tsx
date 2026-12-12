/**
 * Two wordings of one label where the approved mobile and desktop finals
 * differ (e.g. "Unggah" / "Unggah foto"). CSS decides which one is shown
 * (below / from `lg`); the hidden one is `display: none`, so assistive
 * technology reads only the visible wording.
 */
export function ResponsiveText({
    mobile,
    desktop,
}: {
    mobile: string;
    desktop: string;
}) {
    return (
        <>
            <span className="lg:hidden">{mobile}</span>
            <span className="hidden lg:inline">{desktop}</span>
        </>
    );
}
