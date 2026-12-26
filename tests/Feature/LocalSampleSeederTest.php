<?php

use App\Enums\PaymentStatus;
use App\Models\Article;
use App\Models\BusinessSettings;
use App\Models\Contact;
use App\Models\Customer;
use App\Models\Expense;
use App\Models\GalleryPhoto;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\StockMovement;
use App\Models\Testimonial;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use App\Models\User;
use App\Reports\ReportQuery;
use App\Reports\ReportRange;
use App\Support\ArticleDocument;
use Carbon\CarbonImmutable;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\LocalSampleSeeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

test('local sample seeding populates every business module with consistent records and real image files', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-12 10:00:00', 'Asia/Jakarta'));
    $this->app->instance('env', 'local');
    Storage::fake('public');
    $admin = User::factory()->create();
    $password = $admin->password;
    BusinessSettings::current()->update(['address' => 'Alamat asli pemilik']);
    $expense = Expense::factory()->create(['created_by' => $admin->id]);

    $this->seed(DatabaseSeeder::class);

    expect(User::count())->toBe(1);
    expect($admin->fresh()->password)->toBe($password);
    expect(Auth::guard('customer')->validate(['email' => 'pembeli@dikafarm.test', 'password' => 'password']))->toBeTrue();
    expect(BusinessSettings::current()->address)->toBe('Alamat asli pemilik');
    $this->assertModelExists($expense);
    $this->assertDatabaseCount('products', 12);
    expect(Product::visible()->count())->toBe(10);
    expect(Product::whereNotNull('archived_at')->count())->toBe(1);
    $this->assertDatabaseCount('product_images', 12);
    $this->assertDatabaseCount('articles', 8);
    expect(Article::published()->count())->toBe(7);
    expect(GalleryPhoto::where('is_visible', true)->count())->toBe(8);
    $this->assertDatabaseCount('testimonials', 6);
    $this->assertDatabaseCount('contacts', 3);
    expect(Contact::onSite()->count())->toBe(0);
    $this->assertDatabaseCount('transactions', 36);
    $this->assertDatabaseCount('transaction_corrections', 6);
    $this->assertDatabaseCount('payment_refunds', 3);
    expect(Payment::whereNotNull('voided_at')->count())->toBe(3);
    expect(Transaction::where('order_status', 'dibatalkan')->count())->toBe(6);
    expect(Transaction::wherePaymentStatus(PaymentStatus::Belum)->count())->toBe(12);
    expect(Transaction::wherePaymentStatus(PaymentStatus::Sebagian)->count())->toBe(12);
    expect(Transaction::wherePaymentStatus(PaymentStatus::Lunas)->count())->toBe(6);
    $this->assertDatabaseCount('expenses', 29);
    expect(Expense::onlyTrashed()->count())->toBe(1);

    foreach (Transaction::withPaidAmounts()->with('items')->get() as $transaction) {
        expect((int) $transaction->items->sum('line_total'))->toBe($transaction->items_total);
        expect($transaction->outstanding())->toBeGreaterThanOrEqual(0);
        expect($transaction->effectivePaid())->toBeLessThanOrEqual($transaction->total_amount);
    }
    expect(Product::whereNull('weight_grams')->count())->toBe(1);
    expect(StockMovement::where('reason', 'sale')->count())->toBeGreaterThan(0);
    foreach (Product::all() as $product) {
        expect($product->stock)->toBe((int) StockMovement::where('product_id', $product->id)->sum('delta'));
    }
    foreach (Article::all() as $article) {
        expect(ArticleDocument::normalize($article->body))->toEqual($article->body);
    }
    $paths = [...ProductImage::pluck('path'), ...Article::pluck('cover_path'), ...GalleryPhoto::pluck('path')];
    Storage::disk('public')->assertExists($paths);

    $report = (new ReportQuery(new ReportRange('monthly', '2026-12-01', '2026-12-31')))->report();
    expect($report['stats']['omzet'])->toBeGreaterThan(0);
    expect($report['stats']['cashReceived'])->toBeGreaterThan(0);
    expect($report['stats']['expenses'])->toBeGreaterThan(0);
});

test('running the local sample seeder again preserves records and does not duplicate financial history', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-12 10:00:00', 'Asia/Jakarta'));
    $this->app->instance('env', 'local');
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);
    $models = [Customer::class, User::class, Product::class, ProductImage::class, Article::class, Contact::class, GalleryPhoto::class, Testimonial::class, Transaction::class, Payment::class, PaymentRefund::class, TransactionCorrection::class, Expense::class, StockMovement::class];
    $counts = array_map(fn (string $model) => $model::count(), $models);
    $transaction = Transaction::firstOrFail();
    $transaction->update(['note' => 'Catatan yang telah diubah pemilik']);
    $product = Product::firstOrFail();
    $product->update(['base_price' => 99000]);

    $this->seed(DatabaseSeeder::class);

    expect(array_map(fn (string $model) => $model::count(), $models))->toBe($counts);
    expect($transaction->fresh()->note)->toBe('Catatan yang telah diubah pemilik');
    expect($product->fresh()->base_price)->toBe(99000);
    Storage::disk('public')->assertExists('products/sample-bibit-0.jpg');
});

test('sample seeding leaves non-local environments untouched', function (string $seeder) {
    Storage::fake('public');
    $this->app->instance('env', 'production');

    $this->seed($seeder);

    $this->assertDatabaseCount('users', 0);
    $this->assertDatabaseCount('customers', 0);
    $this->assertDatabaseCount('products', 0);
    $this->assertDatabaseCount('transactions', 0);
    expect(BusinessSettings::current()->tagline)->toBeNull();
    expect(Storage::disk('public')->allFiles())->toBeEmpty();
})->with([DatabaseSeeder::class, LocalSampleSeeder::class]);

test('existing sample content and financial records are preserved without duplication', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-12 10:00:00', 'Asia/Jakarta'));
    $this->app->instance('env', 'local');
    Storage::fake('public');
    $admin = User::factory()->create();
    $product = Product::factory()->create(['slug' => 'kopi-arabika', 'name' => 'Kopi Arabika', 'base_price' => 99000]);
    $productPath = 'products/bibit-lama-bibit-0.jpg';
    $galleryPath = 'gallery/kebun-kegiatan-0.jpg';
    Storage::disk('public')->put($productPath, 'existing product image');
    Storage::disk('public')->put($galleryPath, 'existing gallery image');
    $product->images()->create(['path' => $productPath, 'position' => 1]);
    $gallery = GalleryPhoto::factory()->create(['path' => $galleryPath, 'caption' => 'Dokumentasi milik pemilik']);
    $article = Article::factory()->create([
        'slug' => 'menyiapkan-media-tanam-bibit-di-polybag',
        'title' => 'Menyiapkan media tanam bibit di polybag',
        'author_name' => 'Tim DikaFarm',
        'body' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Perawatan bibit.']]]]],
    ]);
    $contact = Contact::factory()->create(['name' => 'Admin Penjualan']);
    $transaction = Transaction::factory()->withLines([[$product, 10, 5000]])->create([
        'submission_token' => 'd1caf000-0000-4000-8000-000000000001',
        'buyer_name' => 'Pak Budi', 'note' => 'Penjualan 001', 'created_by' => $admin->id,
    ]);

    $payment = Payment::factory()->create([
        'transaction_id' => $transaction->id, 'amount' => 1000, 'created_by' => $admin->id,
        'voided_at' => now(), 'voided_by' => $admin->id, 'void_reason' => 'Salah pencatatan.',
    ]);

    $this->seed(DatabaseSeeder::class);

    expect($product->fresh()->name)->toBe('Kopi Arabika');
    expect($product->fresh()->slug)->toBe('kopi-arabika');
    expect($product->fresh()->base_price)->toBe(99000);
    expect($article->fresh()->title)->toBe('Menyiapkan media tanam bibit di polybag');
    expect($article->fresh()->body['content'][0]['content'][0]['text'])->toBe('Perawatan bibit.');
    expect($contact->fresh()->name)->toBe('Admin Penjualan');
    expect($article->fresh()->author_name)->toBe('Tim DikaFarm');
    expect($payment->fresh()->void_reason)->toBe('Salah pencatatan.');
    expect($transaction->fresh()->buyer_name)->toBe('Pak Budi');
    expect($transaction->fresh()->total_amount)->toBe(50000);
    $this->assertDatabaseCount('products', 12);
    $this->assertDatabaseCount('articles', 8);
    $this->assertDatabaseCount('contacts', 3);
    $this->assertDatabaseCount('transactions', 36);
    $this->assertDatabaseCount('product_images', 12);
    $this->assertDatabaseCount('gallery_photos', 9);
    expect($gallery->fresh()->caption)->toBe('Dokumentasi milik pemilik');
    Storage::disk('public')->assertExists([$productPath, $galleryPath]);
});
