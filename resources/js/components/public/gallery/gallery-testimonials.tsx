import { sampleTestimonials } from '@/components/public/sample-testimonials';
import { SectionHeading } from '@/components/public/section-heading';
import { TestimonialCard } from '@/components/public/testimonial-card';

/** Light Leaf band with three white TestimonialCards (392 px, 12 px gaps). Sample records shared with the Homepage. */
export function GalleryTestimonials() {
    return (
        <div className="bg-surface-soft">
            <section aria-labelledby="gallery-testimonials-title" className="layout-container pt-8 pb-10">
                <SectionHeading id="gallery-testimonials-title" number="02" overline="Kata pembeli" title="Kata mereka yang sudah menanam" />
                <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-3">
                    {sampleTestimonials.map((testimonial) => (
                        <li key={testimonial.quote} className="flex">
                            <TestimonialCard className="flex-1 bg-surface" rating={5} {...testimonial} />
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
