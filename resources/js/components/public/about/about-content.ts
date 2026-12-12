import { contact } from '@/routes';

/**
 * TEMPORARY PRESENTATION DATA for "Tentang Kami" (Profil & Alur Pembibitan.png,
 * Phase 5F). The copy, the three highlight figures ("2007", "3 tahap",
 * "Pulau Jawa") and the process descriptions are design-reference samples, NOT
 * confirmed business facts or statistics. The final's process "photos" are
 * labelled placeholders; no process photographs exist, so the labelled blocks
 * are kept instead of reusing an unrelated image.
 */
export const aboutIntro = {
    overline: 'Tentang DikaFarm',
    title: 'Berawal dari hobi, tumbuh jadi pembibitan',
    text: 'DikaFarm dimulai tahun 2007 oleh Pak Sutaryo, murni karena hobi dan minat di dunia pembibitan tanaman. Kini dikelola bersama keluarga di Desa Pernasidi, Cilongok, Banyumas, dengan Kopi Arabika dan Aren sebagai bibit andalan.',
} as const;

export const aboutHighlights = [
    { value: '2007', label: 'Mulai membibit' },
    { value: '3 tahap', label: 'Semai, polybag, rawat' },
    { value: 'Pulau Jawa', label: 'Jangkauan pengiriman' },
] as const;

export const aboutProcess = {
    title: 'Dari biji sampai siap tanam',
    subtitle: 'Setiap bibit kami rawat sendiri, jadi Anda tahu asal-usulnya.',
    steps: [
        {
            photoLabel: 'Foto tahap semai biji',
            title: 'Semai biji',
            description:
                'Benih unggul ditanam di media semai (bedengan atau tray) dengan kelembapan dan cahaya yang optimal hingga berkecambah dan muncul daun pertama.',
        },
        {
            photoLabel: 'Foto pindah tanam ke polybag',
            title: 'Pindah tanam ke polybag',
            description:
                'Kecambah yang sudah kuat dipindah ke polybag berisi campuran tanah dan pupuk organik untuk merangsang akar yang kokoh.',
        },
        {
            photoLabel: 'Foto bibit siap tanam',
            title: 'Rawat hingga siap tanam',
            description:
                'Penyiraman, penyiangan gulma, pemupukan berkala, dan pengendalian hama. Siap tanam di umur sekitar 3–6 bulan, tergantung jenis bibit.',
        },
    ],
} as const;

/** Destinations of this page's actions; "Lihat lokasi kebun" opens the contact page. */
export const aboutDestinations: { location?: string } = {
    location: contact().url,
};
