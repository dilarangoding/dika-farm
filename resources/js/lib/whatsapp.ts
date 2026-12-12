/**
 * Input contract for WhatsApp destinations.
 *
 * Accepted: an international number, i.e. an optional leading "+" followed by
 * 8–15 digits whose first digit is 1–9 (country code first, no national
 * trunk "0" and no "00" prefix handling), optionally grouped with spaces,
 * dashes, dots or parentheses ("+62 812-3456-7890"). Anything else (letters,
 * a leading 0 as in "0812…", too short/long, other symbols, empty) is
 * invalid. No country code is assumed or added.
 *
 * This is a syntax check only. It does not prove the number exists or is
 * registered with WhatsApp, and it is deliberately not a full international
 * numbering-plan validation.
 */
const phonePattern = /^\+?[\d\s().-]*$/;

/** Digits-only form of a valid phone (what `wa.me` expects), or undefined when invalid. */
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

/**
 * WhatsApp click-to-chat URL (`https://wa.me/<number>?text=<message>`).
 * Returns undefined when `phone` is invalid (see the contract above), so
 * callers can omit the control instead of rendering a dead link. The message
 * is URL-encoded; an empty message adds no `text` parameter.
 */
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
