import { nurserySteps } from '@/components/public/home/home-content';
import { SectionHeading } from '@/components/public/section-heading';
import { StepItem } from '@/components/public/step-item';

/** Cream band, three steps in equal columns, each under a Line top border. The 16 px circle-to-text gap overrides StepItem's 12 px (Beranda final). */
export function HomeProcess() {
    return (
        <section
            aria-labelledby="home-process-title"
            className="bg-surface-alt"
        >
            <div className="layout-container pt-10 pb-14">
                <SectionHeading
                    id="home-process-title"
                    number="03"
                    overline="Alur pembibitan"
                    title="Dari biji sampai siap tanam"
                />
                <ol className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-3">
                    {nurserySteps.map((step, index) => (
                        <li
                            key={step.title}
                            className="border-t border-line pt-5"
                        >
                            <StepItem
                                className="gap-4"
                                number={index + 1}
                                {...step}
                            />
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
