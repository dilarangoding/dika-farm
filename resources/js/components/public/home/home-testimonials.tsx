import { buyerTestimonials } from '@/components/public/home/home-content';
import { SectionHeading } from '@/components/public/home/section-heading';
import { TestimonialCard } from '@/components/public/testimonial-card';

/** Two TestimonialCards on the white page background (the component's Cream default). Sample text from the final, not real testimonials. */
export function HomeTestimonials() {
    return (
        <section aria-labelledby="home-testimonials-title" className="layout-container pt-12">
            <SectionHeading id="home-testimonials-title" number="05" overline="Kata pembeli" title="Dipercaya petani & relasi" />
            <ul className="mt-5 grid grid-cols-2 gap-3">
                {buyerTestimonials.map((testimonial) => (
                    <li key={testimonial.name} className="flex">
                        <TestimonialCard className="flex-1" rating={5} {...testimonial} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
