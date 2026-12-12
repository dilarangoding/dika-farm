import type { TestimonialData } from '@/components/public/content-types';
import { SectionHeading } from '@/components/public/section-heading';
import { TestimonialCard } from '@/components/public/testimonial-card';

/** Light Leaf band with white TestimonialCards (392 px, 12 px gaps); a neutral line while there are none. */
export function GalleryTestimonials({
    testimonials,
}: {
    testimonials: readonly TestimonialData[];
}) {
    return (
        <div className="bg-surface-soft">
            <section
                aria-labelledby="gallery-testimonials-title"
                className="layout-container pt-8 pb-10"
            >
                <SectionHeading
                    id="gallery-testimonials-title"
                    number="02"
                    overline="Kata pembeli"
                    title="Kata mereka yang sudah menanam"
                />
                {testimonials.length > 0 ? (
                    <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-3">
                        {testimonials.map((testimonial) => (
                            <li key={testimonial.id} className="flex">
                                <TestimonialCard
                                    className="flex-1 bg-surface"
                                    quote={testimonial.quote}
                                    name={testimonial.name}
                                    description={
                                        testimonial.descriptor ?? undefined
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-5 text-body text-content-muted">
                        Belum ada testimoni.
                    </p>
                )}
            </section>
        </div>
    );
}
