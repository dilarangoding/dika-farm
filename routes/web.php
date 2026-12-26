<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\ArticleController;
use App\Http\Controllers\Admin\ArticleImageController;
use App\Http\Controllers\Admin\Auth\LoginController;
use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\ContactController;
use App\Http\Controllers\Admin\ContactSettingsController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExpenseController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\ProductImageController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\SaleController;
use App\Http\Controllers\Admin\ShippingSettingsController;
use App\Http\Controllers\Admin\StockController;
use App\Http\Controllers\Admin\TransactionController;
use App\Http\Controllers\Customer\AccountController as CustomerAccountController;
use App\Http\Controllers\Customer\CartController;
use App\Http\Controllers\Customer\CheckoutController;
use App\Http\Controllers\Customer\LoginController as CustomerLoginController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Customer\RegisterController;
use App\Http\Controllers\Dev\ComponentPlaygroundController;
use App\Http\Controllers\Public\ArticleController as PublicArticleController;
use App\Http\Controllers\Public\CatalogController as PublicCatalogController;
use App\Http\Controllers\Public\GalleryController as PublicGalleryController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\OrderPageController;
use App\Http\Controllers\Public\ProductController as PublicProductController;
use App\Http\Controllers\ShippingAreaController;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/katalog-bibit', PublicCatalogController::class)->name('catalog');
Route::get('/katalog-bibit/{product:slug}', [PublicProductController::class, 'show'])->name('product');
Route::get('/pemesanan', OrderPageController::class)->name('order');
Route::inertia('/tentang-kami', 'public/about')->name('about');
Route::get('/galeri', PublicGalleryController::class)->name('gallery');
Route::inertia('/kontak', 'public/contact')->name('contact');
Route::get('/artikel', [PublicArticleController::class, 'index'])->name('articles');
Route::get('/artikel/{article:slug}', [PublicArticleController::class, 'show'])->name('article');

if (app()->environment('local')) {
    Route::get('/dev/components', ComponentPlaygroundController::class)->name('dev.components');
}

// Cart, checkout and orders of the logged-in buyer.
Route::middleware(['auth:customer', AuthenticateSession::class])->group(function () {
    Route::get('/keranjang', [CartController::class, 'show'])->name('cart');
    Route::post('/keranjang', [CartController::class, 'store'])->name('cart.store');
    Route::put('/keranjang', [CartController::class, 'update'])->name('cart.update');
    Route::delete('/keranjang/{product:slug}', [CartController::class, 'destroy'])->name('cart.destroy');
    Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('/akun/wilayah', ShippingAreaController::class)->middleware('throttle:area-search')->name('customer.areas');
    Route::get('/pesanan', [CustomerOrderController::class, 'index'])->name('customer.orders.index');
    Route::get('/pesanan/{orderCode}', [CustomerOrderController::class, 'show'])->name('customer.orders.show');
    Route::post('/pesanan/{orderCode}/bayar', [CustomerOrderController::class, 'pay'])->middleware('throttle:payment')->name('customer.orders.pay');
});

// Buyer accounts. Buyers use the `customer` guard, never the administrators' `web` guard.
Route::name('customer.')->group(function () {
    Route::middleware('guest:customer')->group(function () {
        Route::get('/daftar', [RegisterController::class, 'create'])->name('register');
        Route::post('/daftar', [RegisterController::class, 'store'])->name('register.store');
        Route::get('/masuk', [CustomerLoginController::class, 'create'])->name('login');
        Route::post('/masuk', [CustomerLoginController::class, 'store'])->name('login.store');
    });

    Route::middleware(['auth:customer', AuthenticateSession::class])->group(function () {
        Route::post('/keluar', [CustomerLoginController::class, 'destroy'])->name('logout');
        Route::get('/akun', [CustomerAccountController::class, 'show'])->name('account');
        Route::put('/akun', [CustomerAccountController::class, 'update'])->name('account.update');
        Route::put('/akun/alamat', [CustomerAccountController::class, 'updateAddress'])->name('account.address');
        Route::put('/akun/kata-sandi', [CustomerAccountController::class, 'updatePassword'])->name('account.password');
    });
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest:web')->group(function () {
        Route::get('/masuk', [LoginController::class, 'create'])->name('login');
        Route::post('/masuk', [LoginController::class, 'store'])->name('login.store');
    });

    Route::middleware(['auth:web', 'active', AuthenticateSession::class])->group(function () {
        Route::post('/keluar', [LoginController::class, 'destroy'])->name('logout');

        Route::get('/akun', [AccountController::class, 'show'])->name('account');
        Route::put('/akun', [AccountController::class, 'update'])->name('account.update');
        Route::put('/akun/kata-sandi', [AccountController::class, 'updatePassword'])->name('account.password');

        Route::get('/', DashboardController::class)->name('dashboard');

        // Sample rows only, never registered in production.
        if (app()->environment(['local', 'testing'])) {
            Route::inertia('/contoh/halaman-lama', 'admin/store-changes-preview')->name('store.preview');
        }

        Route::get('/pesanan', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/pesanan/{orderCode}', [OrderController::class, 'show'])->name('orders.show');
        Route::patch('/pesanan/{orderCode}/status', [OrderController::class, 'update'])->name('orders.update');
        Route::post('/pesanan/{orderCode}/pembatalan', [OrderController::class, 'cancel'])->name('orders.cancel');
        Route::get('/pelanggan', CustomerController::class)->name('store.customers');

        Route::get('/pengiriman', [ShippingSettingsController::class, 'show'])->name('store.shipping');
        Route::put('/pengiriman', [ShippingSettingsController::class, 'update'])->name('store.shipping.update');
        Route::get('/pengiriman/wilayah', ShippingAreaController::class)->middleware('throttle:area-search')->name('store.shipping.areas');

        Route::get('/stok', [StockController::class, 'index'])->name('store.stock');
        Route::post('/stok/{product}/penyesuaian', [StockController::class, 'adjust'])->name('store.stock.adjust');

        Route::get('/penjualan/baru', [SaleController::class, 'create'])->name('sales');
        Route::post('/penjualan', [SaleController::class, 'store'])->name('sales.store');

        Route::get('/transaksi', [TransactionController::class, 'index'])->name('transactions');
        Route::get('/transaksi/{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
        Route::get('/transaksi/{transaction}/ubah', [TransactionController::class, 'edit'])->name('transactions.edit');
        Route::put('/transaksi/{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
        Route::patch('/transaksi/{transaction}/status-pesanan', [TransactionController::class, 'updateOrderStatus'])->name('transactions.orderStatus');
        Route::put('/transaksi/{transaction}/koreksi', [TransactionController::class, 'correct'])->name('transactions.correct');
        Route::post('/transaksi/{transaction}/pembatalan', [TransactionController::class, 'cancel'])->name('transactions.cancel');

        Route::post('/transaksi/{transaction}/pembayaran', [PaymentController::class, 'store'])->name('transactions.payments.store');
        Route::post('/pembayaran/{payment}/batal', [PaymentController::class, 'void'])->name('payments.void');
        Route::post('/pembayaran/{payment}/pengembalian', [PaymentController::class, 'refund'])->name('payments.refund');
        Route::post('/pengembalian/{refund}/batal', [PaymentController::class, 'voidRefund'])->name('refunds.void');

        Route::get('/pengeluaran', [ExpenseController::class, 'index'])->name('expenses');
        Route::post('/pengeluaran', [ExpenseController::class, 'store'])->name('expenses.store');
        Route::put('/pengeluaran/{expense}', [ExpenseController::class, 'update'])->name('expenses.update');
        Route::delete('/pengeluaran/{expense}', [ExpenseController::class, 'destroy'])->name('expenses.destroy');
        Route::get('/laporan-keuangan', [ReportController::class, 'index'])->name('reports');
        Route::get('/laporan-keuangan/ekspor/{format}', [ReportController::class, 'export'])->middleware('throttle:exports')->name('reports.export');

        Route::get('/katalog-bibit', [CatalogController::class, 'index'])->name('catalog');
        Route::get('/katalog-bibit/baru', [CatalogController::class, 'create'])->name('catalog.create');
        Route::post('/katalog-bibit', [CatalogController::class, 'store'])->name('catalog.store');
        Route::get('/katalog-bibit/{product}/ubah', [CatalogController::class, 'edit'])->name('catalogEdit');
        Route::put('/katalog-bibit/{product}', [CatalogController::class, 'update'])->name('catalog.update');
        Route::patch('/katalog-bibit/{product}/tampilan', [CatalogController::class, 'visibility'])->name('catalog.visibility');
        Route::post('/katalog-bibit/{product}/arsip', [CatalogController::class, 'archive'])->name('catalog.archive');
        Route::post('/katalog-bibit/{product}/foto', [ProductImageController::class, 'store'])->name('catalog.images.store');
        Route::patch('/katalog-bibit/{product}/foto/urutan', [ProductImageController::class, 'reorder'])->name('catalog.images.reorder');
        Route::delete('/foto-bibit/{image}', [ProductImageController::class, 'destroy'])->name('catalog.images.destroy');
        Route::get('/artikel', [ArticleController::class, 'index'])->name('articles');
        Route::get('/artikel/baru', [ArticleController::class, 'create'])->name('articleCreate');
        Route::post('/artikel', [ArticleController::class, 'store'])->name('articles.store');
        Route::post('/artikel/gambar', [ArticleImageController::class, 'store'])->name('articles.images.store');
        Route::get('/artikel/{article}/ubah', [ArticleController::class, 'edit'])->name('articles.edit');
        Route::put('/artikel/{article}', [ArticleController::class, 'update'])->name('articles.update');
        Route::delete('/artikel/{article}', [ArticleController::class, 'destroy'])->name('articles.destroy');

        Route::get('/galeri', [GalleryController::class, 'index'])->name('gallery');
        Route::post('/galeri/foto', [GalleryController::class, 'storePhoto'])->name('gallery.photos.store');
        Route::patch('/galeri/foto/urutan', [GalleryController::class, 'reorderPhotos'])->name('gallery.photos.reorder');
        Route::put('/galeri/foto/{photo}', [GalleryController::class, 'updatePhoto'])->name('gallery.photos.update');
        Route::delete('/galeri/foto/{photo}', [GalleryController::class, 'destroyPhoto'])->name('gallery.photos.destroy');
        Route::post('/testimoni', [GalleryController::class, 'storeTestimonial'])->name('testimonials.store');
        Route::patch('/testimoni/urutan', [GalleryController::class, 'reorderTestimonials'])->name('testimonials.reorder');
        Route::put('/testimoni/{testimonial}', [GalleryController::class, 'updateTestimonial'])->name('testimonials.update');
        Route::delete('/testimoni/{testimonial}', [GalleryController::class, 'destroyTestimonial'])->name('testimonials.destroy');

        Route::get('/pengaturan-kontak', [ContactSettingsController::class, 'show'])->name('contactSettings');
        Route::put('/pengaturan-kontak', [ContactSettingsController::class, 'update'])->name('contactSettings.update');
        Route::post('/kontak', [ContactController::class, 'store'])->name('contacts.store');
        Route::patch('/kontak/urutan', [ContactController::class, 'reorder'])->name('contacts.reorder');
        Route::put('/kontak/{contact}', [ContactController::class, 'update'])->name('contacts.update');
        Route::delete('/kontak/{contact}', [ContactController::class, 'destroy'])->name('contacts.destroy');
    });
});
