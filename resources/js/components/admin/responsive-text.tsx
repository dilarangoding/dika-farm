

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
