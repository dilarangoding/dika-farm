import { WhatsAppIcon } from '@/components/ui/brand-icons';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';

export type FloatingWhatsAppContact = {

    label: string;

    phone: string;

    description?: string;
};

export type FloatingWhatsAppProps = {

    contacts: readonly FloatingWhatsAppContact[];

    message?: string;

    label?: string;
    className?: string;
};

const buttonClasses =
    'fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-whatsapp text-white shadow-floating focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp lg:right-8';

export function FloatingWhatsApp({
    contacts,
    message,
    label = 'Chat WhatsApp',
    className,
}: FloatingWhatsAppProps) {
    const validContacts = contacts.flatMap((contact) => {
        const href = buildWhatsAppUrl(contact.phone, message);

        return href ? [{ ...contact, href }] : [];
    });

    if (validContacts.length === 0) {
        return (
            <button
                type="button"
                disabled
                aria-label={`${label} (belum tersedia)`}
                className={cn(buttonClasses, 'cursor-not-allowed', className)}
            >
                <WhatsAppIcon className="size-7" />
            </button>
        );
    }

    if (validContacts.length === 1) {
        return (
            <a
                href={validContacts[0].href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={cn(buttonClasses, className)}
            >
                <WhatsAppIcon className="size-7" />
            </a>
        );
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={label}
                    className={cn(buttonClasses, className)}
                >
                    <WhatsAppIcon className="size-7" />
                </button>
            </PopoverTrigger>
            <PopoverContent side="top" align="end" className="w-72 p-2">
                <ul>
                    {validContacts.map((contact) => (
                        <li key={contact.href}>
                            <a
                                href={contact.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex flex-col rounded-thumb px-3 py-2 hover:bg-surface-alt focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                            >
                                <span className="text-label text-content">
                                    {contact.label}
                                </span>
                                {contact.description ? (
                                    <span className="text-caption text-content-muted">
                                        {contact.description}
                                    </span>
                                ) : null}
                            </a>
                        </li>
                    ))}
                </ul>
            </PopoverContent>
        </Popover>
    );
}
