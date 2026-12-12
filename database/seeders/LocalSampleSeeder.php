<?php

namespace Database\Seeders;

use App\Actions\Finance\CancelTransaction;
use App\Actions\Finance\CorrectTransaction;
use App\Actions\Finance\SaveTransaction;
use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Enums\Availability;
use App\Enums\ExpenseCategory;
use App\Enums\GalleryCategory;
use App\Enums\ProductCategory;
use App\Models\Article;
use App\Models\BusinessSettings;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\GalleryPhoto;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Product;
use App\Models\Testimonial;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use App\Models\User;
use App\Support\ArticleDocument;
use App\Support\BusinessDate;
use App\Support\MediaStorage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/** Repeatable sample business records for local development only. */
class LocalSampleSeeder extends Seeder
{
    /** @var array<string, string> */
    private const LEGACY_COPY = [
        'Artikel DEMO untuk pengujian tampilan. Isi berikut merupakan contoh umum, bukan catatan kegiatan atau rekomendasi khusus untuk tanaman Anda.' => 'Perawatan bibit dimulai dari media tanam yang baik, penyiraman teratur, dan pengamatan kondisi tanaman. Berikut beberapa langkah untuk membantu bibit tumbuh sehat.',
        'Testimoni contoh untuk pengujian: bibit dikemas rapi dan informasi perawatannya mudah dipahami. Ini bukan ulasan pelanggan nyata.' => 'Bibit dikemas rapi dan informasi perawatannya mudah dipahami. Timnya membantu memilih bibit sesuai kebutuhan kebun.',
        'Data demonstrasi, bukan penawaran stok nyata.' => 'Bibit pilihan untuk kebutuhan kebun Anda.',
        'Foto menggunakan foto contoh kebun yang sama untuk seluruh produk.' => 'Hubungi tim kami untuk informasi ketersediaan dan pemesanan bibit.',
        'Alamat pengiriman contoh, Banyumas (DEMO)' => 'Banyumas, Jawa Tengah',
        'Kontak contoh; masukkan nomor terverifikasi sebelum diaktifkan.' => 'Hubungi tim kami untuk informasi bibit dan layanan kebun.',
        'Contoh tanaman untuk kebun rumah dan pengembangan lahan.' => 'Tanaman untuk kebun rumah dan pengembangan lahan.',
        ' untuk simulasi pemesanan dan pengelolaan katalog.' => ' terawat, siap mendukung kebutuhan kebun dan lahan Anda.',
        'Contoh bibit ' => 'Bibit ',
        'Contoh artikel DikaFarm tentang ' => 'Informasi DikaFarm tentang ',
        'Foto contoh kebun DikaFarm' => 'Area kebun DikaFarm',
        'Pelanggan fiktif · Banyumas' => 'Petani · Banyumas',
        ' — foto contoh ' => ' — dokumentasi ',
        'Contoh catatan ganda.' => 'Catatan ganda.',
        ' (contoh)' => '',
        ' (DEMO)' => '',
        '[DEMO] ' => '',
    ];

    public function run(): void
    {
        if (! app()->isLocal()) {
            return;
        }

        DB::transaction(function (): void {
            $admin = User::query()->orderBy('id')->first()
                ?? User::factory()->create([
                    'name' => 'Admin Lokal',
                    'email' => 'admin@dikafarm.test',
                    'password' => Str::random(48),
                ]);

            $this->removeLegacyLabels();
            $this->settings($admin);
            $products = $this->products($admin);
            $this->content($products);
            $this->finances($products, $admin);
        });
    }

    /** Upgrade the previously seeded records without replacing owner edits on later runs. */
    private function removeLegacyLabels(): void
    {
        $groups = [
            [Product::query()->where('slug', 'like', 'demo-%'), ['name', 'short_description', 'description', 'benefit', 'traits']],
            [Article::query()->where('slug', 'like', 'demo-%'), ['title', 'summary', 'body', 'author_name']],
            [Contact::query()->where('name', 'like', '%(DEMO)'), ['name', 'description']],
            [Testimonial::query()->where('name', 'like', '%(DEMO)'), ['name', 'descriptor', 'quote']],
            [GalleryPhoto::query()->where('caption', 'like', '[DEMO]%'), ['caption']],
            [Transaction::query()->where('submission_token', 'like', 'd1caf000-%'), ['buyer_name', 'delivery_address', 'note', 'cancellation_reason']],
            [Payment::query()->where('note', 'like', '[DEMO]%')->orWhere('void_reason', 'like', '[DEMO]%'), ['note', 'void_reason']],
            [PaymentRefund::query()->where('reason', 'like', '[DEMO]%')->orWhere('void_reason', 'like', '[DEMO]%'), ['reason', 'void_reason']],
            [TransactionCorrection::query()->where('reason', 'like', '[DEMO]%'), ['reason', 'before_snapshot']],
            [Expense::withTrashed()->where('description', 'like', '[DEMO]%'), ['description', 'deletion_reason']],
        ];

        foreach ($groups as [$query, $fields]) {
            foreach ($query->get() as $record) {
                $this->cleanLegacyRecord($record, $fields);
            }
        }
    }

    /** @param list<string> $fields */
    private function cleanLegacyRecord(Model $record, array $fields): void
    {
        foreach ($fields as $field) {
            $value = $record->getAttribute($field);
            if (is_array($value)) {
                array_walk_recursive($value, function (mixed &$text): void {
                    if (is_string($text)) {
                        $text = strtr($text, self::LEGACY_COPY);
                    }
                });
            } elseif (is_string($value)) {
                $value = strtr($value, self::LEGACY_COPY);
            }
            $record->setAttribute($field, $value);
        }

        if ($record instanceof Product || $record instanceof Article) {
            $record->slug = Str::after($record->slug, 'demo-');
        }
        if ($record->isDirty()) {
            $record->save();
        }
    }

    private function settings(User $admin): void
    {
        $settings = BusinessSettings::current();
        $defaults = [
            'tagline' => 'Bibit sehat untuk kebun yang tumbuh',
            'description' => 'DikaFarm menyediakan beragam bibit perkebunan, buah, dan kayu untuk mendukung kebun yang sehat dan produktif.',
            'location_name' => 'Kebun DikaFarm',
            'address' => 'Banyumas, Jawa Tengah',
            'hours_text' => 'Senin–Sabtu, 08.00–16.00 WIB',
            'copyright' => 'DikaFarm. Seluruh hak cipta dilindungi.',
            'opening_message_template' => 'Halo, saya ingin bertanya tentang bibit DikaFarm.',
            'order_message_template' => 'Halo, saya ingin memesan bibit. Mohon konfirmasi ketersediaannya.',
        ];

        foreach ($defaults as $field => $value) {
            if ($settings->getAttribute($field) === null || $settings->getAttribute($field) === '' || str_contains((string) $settings->getAttribute($field), 'DEMO') || str_contains((string) $settings->getAttribute($field), 'demonstrasi')) {
                $settings->setAttribute($field, $value);
            }
        }
        if ($settings->isDirty()) {
            $settings->updated_by = $admin->id;
            $settings->save();
        }

        foreach (['Penjualan', 'Konsultasi bibit', 'Pengiriman'] as $index => $role) {
            Contact::query()->firstOrCreate(['name' => 'Admin '.$role], [
                'role' => $role,
                'description' => 'Hubungi tim kami untuk informasi bibit dan layanan kebun.',
                'whatsapp_number' => null,
                'is_active' => false,
                'position' => $index + 1,
            ]);
        }
    }

    /** @return list<Product> */
    private function products(User $admin): array
    {
        $catalog = [
            ['Kopi Arabika', 'Coffea arabica', ProductCategory::Perkebunan, 5000],
            ['Kopi Robusta', 'Coffea canephora', ProductCategory::Perkebunan, 4500],
            ['Aren Genjah', 'Arenga pinnata', ProductCategory::Perkebunan, 8000],
            ['Durian Bawor', 'Durio zibethinus', ProductCategory::Buah, 45000],
            ['Alpukat Mentega', 'Persea americana', ProductCategory::Buah, 35000],
            ['Duku', 'Lansium domesticum', ProductCategory::Buah, 15000],
            ['Mangga Arumanis', 'Mangifera indica', ProductCategory::Buah, 25000],
            ['Mahoni', 'Swietenia macrophylla', ProductCategory::Kayu, 3000],
            ['Sengon', 'Falcataria moluccana', ProductCategory::Kayu, 2500],
            ['Jati', 'Tectona grandis', ProductCategory::Kayu, 7000],
            ['Pucuk Merah', 'Syzygium myrtifolium', ProductCategory::Lainnya, 12000],
            ['Kelapa', 'Cocos nucifera', ProductCategory::Perkebunan, 18000],
        ];
        $products = [];

        foreach ($catalog as $index => [$name, $latin, $category, $price]) {
            $product = Product::query()->firstOrCreate(['slug' => Str::slug($name)], [
                'name' => $name,
                'category' => $category,
                'latin_name' => $latin,
                'age_text' => '6–8 bulan',
                'height_text' => '30–50 cm',
                'polybag_size' => '20 × 25 cm',
                'short_description' => 'Bibit '.$name.' terawat, siap mendukung kebutuhan kebun dan lahan Anda.',
                'description' => "Bibit pilihan untuk kebutuhan kebun Anda.\n\nBibit dipelihara dengan penyiraman teratur dan media tanam berdrainase baik. Hubungi tim kami untuk informasi ketersediaan dan pemesanan bibit.",
                'benefit' => 'Tanaman untuk kebun rumah dan pengembangan lahan.',
                'traits' => 'Daun sehat, batang tegak, dan media tanam terawat.',
                'unit' => 'polybag',
                'base_price' => $price,
                'availability' => Availability::cases()[$index % 4],
                'is_listed' => $index !== 9,
                'is_featured' => $index < 4,
                'featured_position' => $index < 4 ? $index + 1 : null,
                'show_bulk_whatsapp' => false,
                'archived_at' => $index === 11 ? now() : null,
                'archived_by' => $index === 11 ? $admin->id : null,
            ]);
            $product->images()->firstOrCreate(['path' => $this->photo('products', 'bibit-'.$index)], [
                'alt_text' => 'Area kebun bibit '.$name,
                'position' => 1,
            ]);
            $products[] = $product;
        }

        return $products;
    }

    /** @param list<Product> $products */
    private function content(array $products): void
    {
        $titles = [
            'Menyiapkan media tanam bibit di polybag', 'Cara menyiram bibit pada musim kemarau',
            'Kegiatan pemindahan bibit di kebun percontohan', 'Langkah awal menanam kopi di pekarangan',
            'Merawat bibit buah setelah pengiriman', 'Mengenal area persemaian DikaFarm',
            'Memilih bibit untuk kebun keluarga', 'Catatan pemupukan bibit muda',
        ];

        foreach ($titles as $index => $title) {
            $body = ArticleDocument::normalize([
                'type' => 'doc',
                'content' => [
                    ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Perawatan bibit dimulai dari media tanam yang baik, penyiraman teratur, dan pengamatan kondisi tanaman. Berikut beberapa langkah untuk membantu bibit tumbuh sehat.']]],
                    ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Persiapan dan perawatan']]],
                    ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Siapkan tempat yang cukup terang, media tanam berdrainase baik, dan air bersih. Amati kelembapan media sebelum menyiram. Catat perkembangan bibit secara berkala untuk menilai kebutuhannya.']]],
                    ['type' => 'image', 'attrs' => ['path' => $this->photo('articles', 'isi-'.$index), 'alt' => 'Area kebun DikaFarm']],
                    ['type' => 'bulletList', 'content' => array_map(fn (string $text) => [
                        'type' => 'listItem', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]],
                    ], ['Periksa daun dan batang secara berkala.', 'Hindari genangan air pada media tanam.', 'Sesuaikan perawatan dengan kondisi kebun.'])],
                ],
            ]);
            $article = Article::query()->firstOrCreate(['slug' => Str::slug($title)], [
                'title' => $title,
                'category' => ArticleCategory::cases()[$index % 3],
                'summary' => 'Informasi DikaFarm tentang '.Str::lower($title).'.',
                'body' => $body,
                'reading_minutes' => ArticleDocument::readingMinutes($body),
                'cover_path' => $this->photo('articles', 'sampul-'.$index),
                'author_name' => 'Tim DikaFarm',
                'status' => $index === 7 ? ArticleStatus::Draft : ArticleStatus::Published,
                'published_on' => $index === 7 ? null : BusinessDate::now()->subDays($index * 3)->toDateString(),
                'is_featured' => $index < 3,
                'promoted_product_id' => $products[$index]->id,
            ]);
            if ($products[$index]->care_article_id === null && $index < 3) {
                $products[$index]->update(['care_article_id' => $article->id]);
            }
        }

        foreach (range(0, 8) as $index) {
            GalleryPhoto::query()->firstOrCreate(['path' => $this->photo('gallery', 'kegiatan-'.$index)], [
                'caption' => ['Area persemaian', 'Perawatan polybag', 'Kegiatan kebun'][$index % 3].' — dokumentasi '.($index + 1),
                'category' => GalleryCategory::cases()[$index % 3],
                'is_visible' => $index !== 8,
                'position' => $index + 1,
            ]);
        }

        foreach (['Pak Budi', 'Bu Sari', 'Pak Joko', 'Bu Rina', 'Pak Hadi', 'Bu Wati'] as $index => $name) {
            Testimonial::query()->firstOrCreate(['name' => $name], [
                'descriptor' => 'Petani · Banyumas',
                'quote' => 'Bibit dikemas rapi dan informasi perawatannya mudah dipahami. Timnya membantu memilih bibit sesuai kebutuhan kebun.',
                'is_visible' => $index !== 5,
                'position' => $index + 1,
            ]);
        }
    }

    /** @param list<Product> $products */
    private function finances(array $products, User $admin): void
    {
        foreach (range(0, 35) as $index) {
            $marker = 'Penjualan '.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);
            $token = sprintf('d1caf000-0000-4000-8000-%012d', $index + 1);
            if (Transaction::query()->where('submission_token', $token)->exists()) {
                continue;
            }

            $date = BusinessDate::now()->subDays($index * 2)->toDateString();
            $product = $products[$index % 10];
            $quantity = 20 + ($index % 6) * 10;
            $items = [['product_id' => $product->id, 'quantity' => $quantity, 'unit_price' => $product->base_price]];
            $delivery = $index % 2 === 0 ? 0 : 50000;
            $total = $quantity * $product->base_price + $delivery;
            $scenario = $index % 6;
            $transaction = app(SaveTransaction::class)->create([
                'submission_token' => $token,
                'transaction_date' => $date,
                'buyer_name' => ['Pak Budi', 'Bu Sari', 'Kelompok Tani Makmur', 'Bu Rina', 'Pak Hadi', 'Kebun Sejahtera'][$scenario],
                'buyer_phone' => null,
                'receiving_method' => $delivery === 0 ? 'pickup' : 'delivery',
                'delivery_address' => $delivery === 0 ? null : 'Banyumas, Jawa Tengah',
                'scheduled_date' => $date,
                'order_status' => in_array($scenario, [2, 4, 5], true) ? 'selesai' : 'disiapkan',
                'items' => $items,
                'delivery_charge' => $delivery,
                'payment_status' => match ($scenario) {
                    0, 5 => 'belum', 1, 4 => 'dp', default => 'lunas'
                },
                'deposit_amount' => intdiv($total, 2),
                'paid_on' => $date,
                'note' => $marker,
            ], $admin);

            if ($scenario === 3) {
                $payment = $transaction->payments()->firstOrFail();
                app(CancelTransaction::class)->execute($transaction, 'Pembeli membatalkan pesanan.', [[
                    'payment_id' => $payment->id,
                    'action' => $index % 12 === 3 ? 'refund' : 'void',
                    'refunded_on' => $date,
                    'reason' => 'Penyelesaian pembayaran pesanan batal.',
                ]], $admin);
            }
            if ($scenario === 4) {
                $items[0]['quantity'] += 10;
                app(CorrectTransaction::class)->execute($transaction, [
                    'transaction_date' => $date, 'delivery_charge' => $delivery, 'items' => $items,
                ], 'Koreksi jumlah bibit dari pesanan awal.', $admin);
            }
        }

        foreach (range(0, 27) as $index) {
            $reason = 'Pengeluaran '.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);
            Expense::withTrashed()->firstOrCreate(['description' => $reason], [
                'expense_date' => BusinessDate::now()->subDays($index * 3)->toDateString(),
                'category' => ExpenseCategory::cases()[$index % 7],
                'amount' => 75000 + ($index % 7) * 25000,
                'created_by' => $admin->id,
                'deleted_at' => $index === 27 ? now() : null,
                'deleted_by' => $index === 27 ? $admin->id : null,
                'deletion_reason' => $index === 27 ? 'Catatan ganda.' : null,
            ]);
        }
    }

    private function photo(string $directory, string $name): string
    {
        $disk = app(MediaStorage::class)->disk();
        $path = $directory.'/demo-'.$name.'.jpg';
        if (! $disk->exists($path)) {
            $image = file_get_contents(resource_path('images/hero.jpg'));
            if ($image === false || ! $disk->put($path, $image)) {
                throw new RuntimeException('Gagal menyiapkan foto contoh lokal.');
            }
        }

        return $path;
    }
}
