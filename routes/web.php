<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\Auth\LoginController;
use App\Http\Controllers\AdminProductEditController;
use App\Http\Controllers\ArticleDetailController;
use App\Http\Controllers\Dev\ComponentPlaygroundController;
use App\Http\Controllers\ProductDetailController;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'public/home')->name('home');
Route::inertia('/katalog-bibit', 'public/catalog')->name('catalog');
Route::get('/katalog-bibit/{slug}', ProductDetailController::class)->name('product');
Route::inertia('/pemesanan', 'public/order')->name('order');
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
        Route::inertia('/katalog-bibit', 'admin/catalog')->name('catalog');
        Route::get('/katalog-bibit/{slug}/ubah', AdminProductEditController::class)->name('catalogEdit');
        Route::inertia('/artikel', 'admin/articles')->name('articles');
        Route::inertia('/artikel/baru', 'admin/article-create')->name('articleCreate');
        Route::inertia('/galeri', 'admin/gallery')->name('gallery');
        Route::inertia('/pengaturan-kontak', 'admin/contact-settings')->name('contactSettings');
    });
});
