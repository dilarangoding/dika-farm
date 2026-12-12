import type { TestimonialData } from '@/components/public/content-types';
import { SectionHeading } from '@/components/public/section-heading';
import { TestimonialCard } from '@/components/public/testimonial-card';

/** Up to two TestimonialCards on the white page background (the component's Cream default); a neutral line while there are none. */
export function HomeTestimonials({
    testimonials,
}: {
    testimonials: readonly TestimonialData[];
}) {
    return (
        <section
            aria-labelledby="home-testimonials-title"
            className="layout-container pt-12"
        >
            <SectionHeading
                id="home-testimonials-title"
                number="05"
                overline="Kata pembeli"
                title="Dipercaya petani & relasi"
            />
            {testimonials.length > 0 ? (
                <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {testimonials.map((testimonial) => (
                        <li key={testimonial.id} className="flex">
                            <TestimonialCard
                                className="flex-1"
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
    );
}
