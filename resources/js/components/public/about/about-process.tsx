import {
    aboutHighlights,
    aboutProcess,
} from '@/components/public/about/about-content';
import { SectionHeading } from '@/components/public/section-heading';
import { StepItem } from '@/components/public/step-item';

/** Highlight figures and three illustrated nursery steps. */
export function AboutHighlightsAndProcess() {
    return (
        <>
            <section
                aria-label="Sekilas DikaFarm"
                className="layout-container pt-6"
            >
                <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {aboutHighlights.map((item) => (
                        <li
                            key={item.value}
                            className="border-l border-forest pl-3"
                        >
                            <p className="text-section-mobile text-forest lg:text-h2">
                                {item.value}
                            </p>
                            <p className="text-caption text-content-muted">
                                {item.label}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>
            <section
                aria-labelledby="about-process-title"
                className="layout-container pt-10"
            >
                <SectionHeading
                    id="about-process-title"
                    number="02"
                    overline="Alur pembibitan"
                    title={aboutProcess.title}
                />
                <p className="mt-2 text-body text-content-muted">
                    {aboutProcess.subtitle}
                </p>
                <ol className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-4">
                    {aboutProcess.steps.map((step, index) => (
                        <li key={step.title}>
                            <img
                                src={step.image}
                                alt={step.imageAlt}
                                width={1536}
                                height={1024}
                                loading="lazy"
                                decoding="async"
                                className="h-30 w-full rounded-hero bg-surface-soft object-cover"
                            />
                            <div className="mt-3 border-t border-line pt-5">
                                <StepItem
                                    className="gap-4"
                                    number={index + 1}
                                    title={step.title}
                                    description={step.description}
                                />
                            </div>
                        </li>
                    ))}
                </ol>
                <p className="mt-3 text-caption text-content-muted">
                    Gambar merupakan ilustrasi tahapan pembibitan.
                </p>
            </section>
        </>
    );
}
