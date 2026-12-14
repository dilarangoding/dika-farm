

const phonePattern = /^\+?[\d\s().-]*$/;

export function normalizeWhatsAppPhone(phone: string): string | undefined {
    const trimmed = phone.trim();

    if (!phonePattern.test(trimmed)) {
        return undefined;
    }

    const digits = trimmed.replace(/\D/g, '');

    return /^[1-9]\d{7,14}$/.test(digits) ? digits : undefined;
}

export function isValidWhatsAppPhone(phone: string): boolean {
    return normalizeWhatsAppPhone(phone) !== undefined;
}

export function buildWhatsAppUrl(
    phone: string,
    message?: string,
): string | undefined {
    const digits = normalizeWhatsAppPhone(phone);

    if (digits === undefined) {
        return undefined;
    }

    const url = `https://wa.me/${digits}`;

    return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
