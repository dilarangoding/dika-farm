<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\ListSearch;
use App\Support\PhoneNumber;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    private const PAGE_SIZE = 10;

    public function __invoke(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));

        $customers = Customer::query()
            ->when($q !== '', function (Builder $query) use ($q): void {
                $query->where(function (Builder $inner) use ($q): void {
                    $inner->where('name', 'like', ListSearch::contains($q))
                        ->orWhere('email', 'like', ListSearch::contains($q));

                    if (($phone = ListSearch::phone($q)) !== null) {
                        $inner->orWhere('phone', 'like', $phone);
                    }
                });
            })
            ->withCount(['orders as paid_orders_count' => fn (Builder $query) => $query->whereNotNull('paid_at')])
            ->latest()
            ->latest('id')
            ->paginate(self::PAGE_SIZE)
            ->withQueryString();

        return Inertia::render('admin/customers', [
            'customers' => ListSearch::page($customers, fn (Customer $customer) => [
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => PhoneNumber::display($customer->phone),
                'whatsappPhone' => $customer->phone,
                'paidOrders' => (int) $customer->getAttribute('paid_orders_count'),
                'registeredAt' => $customer->created_at?->toIso8601String(),
            ]),
            'filters' => ['q' => $q],
        ]);
    }
}
