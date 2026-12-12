import { Example, ShowcaseSection } from '@/components/dev/showcase-section';

/** Pointer to the single editable checklist; no checklist state is kept here. */
export function VerificationSection() {
    return (
        <ShowcaseSection
            id="verification"
            title="Verification backlog"
            reference="docs/COMPONENT_VERIFICATION.md"
        >
            <Example title="How to verify">
                <ol className="list-decimal space-y-2 pl-5 text-body">
                    <li>
                        Open <code>docs/COMPONENT_VERIFICATION.md</code> (the
                        only editable checklist; <code>docs/PROGRESS.md</code>{' '}
                        links to it).
                    </li>
                    <li>
                        Work through the groups of this playground top to
                        bottom; record Passed / Failed / Blocked / Accepted
                        deviation and your observations in that document.
                    </li>
                    <li>
                        Viewport-dependent behavior: use the iframe frames in
                        this page (real viewport) or the browser's responsive
                        mode. A narrow <code>div</code> does NOT trigger
                        Tailwind breakpoints (<code>md:</code>, <code>lg:</code>
                        ) and must not be treated as a mobile preview.
                    </li>
                    <li>
                        Keyboard checks: Tab/Shift+Tab, arrows, Space/Enter,
                        Escape. Overlay checks: focus trap, focus return, scroll
                        lock, backdrop.
                    </li>
                    <li>
                        Findings that need component changes are handled in
                        separately authorized tasks; do not fix them ad hoc.
                    </li>
                </ol>
            </Example>
        </ShowcaseSection>
    );
}
