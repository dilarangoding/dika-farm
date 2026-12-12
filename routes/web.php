<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\Auth\LoginController;
use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\ContactController;
use App\Http\Controllers\Admin\ContactSettingsController;
use App\Http\Controllers\Admin\ProductImageController;
use App\Http\Controllers\ArticleDetailController;
use App\Http\Controllers\Dev\ComponentPlaygroundController;
use App\Http\Controllers\Public\CatalogController as PublicCatalogController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\OrderPageController;
use App\Http\Controllers\Public\ProductController as PublicProductController;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/katalog-bibit', PublicCatalogController::class)->name('catalog');
Route::get('/katalog-bibit/{product:slug}', [PublicProductController::class, 'show'])->name('product');
Route::get('/pemesanan', OrderPageController::class)->name('order');
Route::inertia('/tentang-kami', 'public/about')->name('about');
Route::inertia('/galeri', 'public/gallery')->name('gallery');
Route::inertia('/kontak', 'public/contact')->name('contact');
Route::inertia('/artikel', 'public/articles')->name('articles');
Route::get('/artikel/{slug}', ArticleDetailController::class)->name('article');

/*
 * Development-only component playground. Guarded twice: the route is only
 * registered in the local environment, and the handler re-checks the
 * environment on every request and answers 404 elsewhere. The second check
 * matters when routes were cached while the environment was local: the cached
 * route list is then served in any environment, but never renders the page
 * outside local. See docs/ARCHITECTURE.md (Phase 4 playground).
 */
if (app()->environment('local')) {
    Route::get('/dev/components', ComponentPlaygroundController::class)->name('dev.components');
}

Route::prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('/masuk', [LoginController::class, 'create'])->name('login');
        Route::post('/masuk', [LoginController::class, 'store'])->name('login.store');
    });

    Route::middleware(['auth', 'active', AuthenticateSession::class])->group(function () {
        Route::post('/keluar', [LoginController::class, 'destroy'])->name('logout');

        Route::get('/akun', [AccountController::class, 'show'])->name('account');
        Route::put('/akun', [AccountController::class, 'update'])->name('account.update');
        Route::put('/akun/kata-sandi', [AccountController::class, 'updatePassword'])->name('account.password');

        // Pages below are replaced by real controllers in later batches.
        Route::inertia('/', 'admin/dashboard')->name('dashboard');
        Route::inertia('/penjualan/baru', 'admin/sales-create')->name('sales');
        Route::inertia('/transaksi', 'admin/transactions')->name('transactions');
        Route::inertia('/pengeluaran', 'admin/expenses')->name('expenses');
        Route::inertia('/laporan-keuangan', 'admin/reports')->name('reports');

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
        Route::inertia('/artikel', 'admin/articles')->name('articles');
        Route::inertia('/artikel/baru', 'admin/article-create')->name('articleCreate');
        Route::inertia('/galeri', 'admin/gallery')->name('gallery');

        Route::get('/pengaturan-kontak', [ContactSettingsController::class, 'show'])->name('contactSettings');
        Route::put('/pengaturan-kontak', [ContactSettingsController::class, 'update'])->name('contactSettings.update');
        Route::post('/kontak', [ContactController::class, 'store'])->name('contacts.store');
        Route::patch('/kontak/urutan', [ContactController::class, 'reorder'])->name('contacts.reorder');
        Route::put('/kontak/{contact}', [ContactController::class, 'update'])->name('contacts.update');
        Route::delete('/kontak/{contact}', [ContactController::class, 'destroy'])->name('contacts.destroy');
    });
});
