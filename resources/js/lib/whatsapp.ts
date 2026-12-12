/**
 * WhatsApp click-to-chat URL (`https://wa.me/<number>?text=<message>`).
 * `phone` must already be in international format (country code, no leading
 * zeros); only non-digit characters such as "+", spaces and dashes are
 * stripped. No country code is assumed or added. Returns undefined when the
 * phone has no digits. The message is URL-encoded.
 */
export function buildWhatsAppUrl(
    phone: string,
    message?: string,
): string | undefined {
    const digits = phone.replace(/\D/g, '');

    if (digits === '') {
        return undefined;
    }

    const url = `https://wa.me/${digits}`;

    return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
