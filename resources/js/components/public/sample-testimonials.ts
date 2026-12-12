/**
 * TEMPORARY PRESENTATION DATA: the customer quotes of the Beranda and Galeri &
 * Testimoni finals. Sample text and placeholder names ("Nama Pembeli"), NOT
 * real testimonials or confirmed customers. The Homepage shows the first two.
 */
export type SampleTestimonial = {
    quote: string;
    name: string;
    description: string;
};

export const sampleTestimonials: readonly SampleTestimonial[] = [
    { quote: 'Bibit kopinya sehat dan seragam. Pak Sutaryo juga sabar menjelaskan cara tanamnya.', name: 'Nama Pembeli', description: 'Petani kopi · Purwokerto' },
    { quote: 'Pesan 500 bibit aren untuk lahan di Cilacap. Dikirim rapi dan ongkirnya dibicarakan jelas di WhatsApp.', name: 'Nama Relasi', description: 'Pebisnis perkebunan · Cilacap' },
    { quote: 'Ambil langsung ke kebun, bisa pilih bibit sendiri. Dikasih tips perawatan juga.', name: 'Nama Pembeli', description: 'Pembeli langsung · Banyumas' },
];
