/** Indonesian Rupiah for display, e.g. 5000 → "Rp5.000". Presentation only; no rounding or tax rules. */
export function formatRupiah(amount: number): string {
    return `Rp${amount.toLocaleString('id-ID')}`;
}
