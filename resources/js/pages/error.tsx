import { Head, Link } from '@inertiajs/react';
import { Logo } from '@/components/shared/logo';
import { buttonClassName } from '@/components/ui/button-styles';
import { home } from '@/routes';

const messages: Record<number, { title: string; description: string }> = {
    403: {
        title: 'Akses ditolak',
        description: 'Anda tidak memiliki izin untuk membuka halaman ini.',
    },
    404: {
        title: 'Halaman tidak ditemukan',
        description: 'Halaman yang Anda cari tidak ada atau sudah dipindahkan.',
    },
    419: {
        title: 'Sesi berakhir',
        description: 'Sesi Anda berakhir. Muat ulang halaman lalu coba lagi.',
    },
    500: {
        title: 'Terjadi kesalahan',
        description:
            'Maaf, terjadi gangguan di server kami. Coba lagi beberapa saat lagi.',
    },
    503: {
        title: 'Sedang dalam perawatan',
        description:
            'Kami sedang melakukan pemeliharaan. Silakan kembali sebentar lagi.',
    },
};

/** Error page for 403/404/419/500/503 (rendered by the exception handler outside local/testing). */
export default function ErrorPage({ status }: { status: number }) {
    const message = messages[status] ?? messages[500];

    return (
        <>
            <Head title={message.title} />
            <main className="grid min-h-screen place-items-center bg-surface-alt px-4">
                <div className="flex max-w-md flex-col items-center gap-4 text-center">
                    <Logo />
                    <p className="text-label text-content-muted">
                        Kode {status}
                    </p>
                    <h1 className="text-h2 text-content">{message.title}</h1>
                    <p className="text-body text-content-muted">
                        {message.description}
                    </p>
                    <Link
                        href={home().url}
                        className={buttonClassName('primary')}
                    >
                        Kembali ke beranda
                    </Link>
                </div>
            </main>
        </>
    );
}
