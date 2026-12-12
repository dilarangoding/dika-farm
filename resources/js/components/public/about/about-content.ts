import { contact } from '@/routes';
import sowingIllustration from '../../../../images/nursery-sowing.png';
import transplantingIllustration from '../../../../images/nursery-transplanting.png';
import readySeedlingsIllustration from '../../../../images/nursery-ready-seedlings.png';

/**
 * TEMPORARY PRESENTATION DATA for "Tentang Kami" (Profil & Alur Pembibitan.png,
 * Phase 5F). The copy, the three highlight figures ("2007", "3 tahap",
 * "Pulau Jawa") and the process descriptions are design-reference samples, NOT
 * confirmed business facts or statistics. Process images are generated
 * illustrations, not documentary photographs of DikaFarm.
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
            image: sowingIllustration,
            imageAlt:
                'Ilustrasi kecambah kopi dengan daun pertama tumbuh di tray semai.',
            title: 'Semai biji',
            description:
                'Benih unggul ditanam di media semai (bedengan atau tray) dengan kelembapan dan cahaya yang optimal hingga berkecambah dan muncul daun pertama.',
        },
        {
            image: transplantingIllustration,
            imageAlt:
                'Ilustrasi tangan memindahkan bibit kopi ke polybag berisi media tanam.',
            title: 'Pindah tanam ke polybag',
            description:
                'Kecambah yang sudah kuat dipindah ke polybag berisi campuran tanah dan pupuk organik untuk merangsang akar yang kokoh.',
        },
        {
            image: readySeedlingsIllustration,
            imageAlt:
                'Ilustrasi barisan bibit kopi berdaun hijau dalam polybag, siap ditanam.',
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
