/** Indonesian Rupiah for display, e.g. 5000 → "Rp5.000". Presentation only; no rounding or tax rules. */
export function formatRupiah(amount: number): string {
    return `Rp${amount.toLocaleString('id-ID')}`;
}

/**
 * Compact Rupiah of the mobile finals: "Rp18,45 jt", "Rp149,5 jt", "Rp850 rb",
 * "Rp0". Below 20 jt two decimals, from 20 jt one (read from the finals'
 * samples: 18,45 / 12,33 but 62,7 / 149,5), trailing zeros dropped. Display
 * formatting only; the rule is Estimated and not a rounding policy for money.
 */
export function formatRupiahCompact(amount: number): string {
    if (amount >= 1_000_000) {
        const millions = amount / 1_000_000;
        const text = millions
            .toFixed(millions < 20 ? 2 : 1)
            .replace(/\.?0+$/, '');

        return `Rp${text.replace('.', ',')} jt`;
    }

    if (amount >= 1_000) {
        return `Rp${Math.round(amount / 1_000).toLocaleString('id-ID')} rb`;
    }

    return `Rp${amount.toLocaleString('id-ID')}`;
}
