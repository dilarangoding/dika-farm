import placeholderPhoto from '../../../../images/placeholder-photo.svg';

/**
 * TEMPORARY PRESENTATION DATA for the Homepage (Phase 5B).
 *
 * Everything below is copied from the sample content of the approved desktop
 * final (Beranda · Desktop.png) so the page can be inspected against it. It is
 * design-reference content, NOT confirmed business data: product names,
 * prices, availability, articles, testimonials and claims must be replaced by
 * page props (or owner-confirmed copy) when the backend phase supplies them.
 * Photographs are replaced by one flat local placeholder; see
 * docs/PAGE_INVENTORY.md for the missing-asset list.
 */

export const homePhotoPlaceholder = placeholderPhoto;

/** Destinations that do not exist yet. Set each when its page is implemented; until then the action renders as unavailable. */
export const homeDestinations: {
    catalog?: string;
    orderForm?: string;
} = {};

export const heroHighlights = [
    { icon: 'sprout', label: 'Disemai sendiri di kebun' },
    { icon: 'check', label: 'Harga jelas per polybag' },
    { icon: 'truck', label: 'Dikirim se-Pulau Jawa' },
] as const;

export const seedCategories = [
    { icon: 'sprout', tint: 'bg-surface-soft', name: 'Perkebunan', examples: 'Kopi Arabika, Aren' },
    { icon: 'apple', tint: 'bg-harvest-light', name: 'Buah', examples: 'Dukuh' },
    { icon: 'tree', tint: 'bg-surface-alt', name: 'Kayu', examples: 'Mahoni, Mangklid' },
    { icon: 'plus', tint: 'bg-sky-light', name: 'Lainnya', examples: 'Tanya stok via WA' },
] as const;

export const featuredProducts = [
    { category: 'Perkebunan', name: 'Bibit Kopi Arabika', price: 'Rp5.000 / polybag' },
    { category: 'Perkebunan', name: 'Bibit Aren', price: 'Rp8.000 / polybag' },
    { category: 'Kayu', name: 'Bibit Mahoni', price: 'Rp3.000 / polybag' },
    { category: 'Buah', name: 'Bibit Dukuh', price: 'Rp15.000 / polybag' },
] as const;

export const nurserySteps = [
    { title: 'Semai biji', description: 'Benih unggul ditanam di media semai dengan kelembapan dan cahaya yang dijaga hingga muncul daun pertama.' },
    { title: 'Pindah tanam ke polybag', description: 'Kecambah yang kuat dipindah ke polybag berisi tanah dan pupuk organik agar akarnya kokoh.' },
    { title: 'Rawat hingga siap tanam', description: 'Disiram, disiangi, dan dipupuk rutin. Siap jual di umur sekitar 3–6 bulan, tergantung jenis bibit.' },
] as const;

export const guideArticles = [
    { category: 'Panduan perawatan', title: 'Cara merawat bibit Kopi Arabika setelah dibeli', excerpt: 'Langkah penyiraman, naungan, dan pemupukan di minggu-minggu pertama.' },
    { category: 'Info aren', title: 'Menanam aren: jarak tanam dan pemupukan awal', excerpt: 'Panduan singkat menyiapkan lahan dan lubang tanam untuk bibit aren.' },
] as const;

export const buyerTestimonials = [
    { quote: 'Bibit kopinya sehat dan seragam. Pak Sutaryo juga sabar menjelaskan cara tanamnya.', name: 'Nama Pembeli', description: 'Petani kopi · Purwokerto' },
    { quote: 'Pesan 500 bibit aren untuk lahan di Cilacap. Dikirim rapi dan ongkirnya dibicarakan jelas di WhatsApp.', name: 'Nama Relasi', description: 'Pebisnis perkebunan · Cilacap' },
] as const;
