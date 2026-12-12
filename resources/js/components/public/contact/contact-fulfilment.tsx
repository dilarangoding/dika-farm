import { Store, Truck } from 'lucide-react';
import { contactCopy, fulfilmentOptions } from '@/components/public/contact/contact-content';

const icons = { pickup: Store, delivery: Truck } as const;

/** Cream band "Ambil atau kirim bibit": two white information cards (594 px, 12 px gap). Static; no actions in the final. */
export function ContactFulfilment() {
    return (
        <div className="bg-surface-alt">
            <section aria-labelledby="contact-fulfilment-title" className="layout-container pt-8 pb-10">
                <h2 id="contact-fulfilment-title" className="text-h2 text-content">{contactCopy.fulfilmentTitle}</h2>
                <ul className="mt-4 grid grid-cols-2 gap-3">
                    {fulfilmentOptions.map((option) => {
                        const Icon = icons[option.icon];

                        return (
                            <li key={option.title} className="rounded-card bg-surface p-5">
                                <Icon aria-hidden="true" className="size-5" />
                                <h3 className="mt-3 text-h3 text-content">{option.title}</h3>
                                <p className="mt-3 text-body text-content-muted">{option.text}</p>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}
