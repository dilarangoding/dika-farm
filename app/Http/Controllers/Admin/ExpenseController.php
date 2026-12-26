<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ExpenseCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReasonRequest;
use App\Http\Requests\Admin\SaveExpenseRequest;
use App\Models\Expense;
use App\Support\BusinessDate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    private const PAGE_SIZE = 10;

    public function index(Request $request): Response
    {
        $month = (string) $request->query('month', '');
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month) === 1 ? $month : BusinessDate::now()->format('Y-m');
        $from = $month.'-01';
        $to = BusinessDate::endOfMonth($from);

        $scope = fn () => Expense::query()->whereBetween('expense_date', [$from, $to]);

        $breakdown = $scope()->selectRaw('category, sum(amount) as total')->groupBy('category')->orderByDesc('total')->toBase()->get()
            ->map(fn ($row) => ['category' => $row->category, 'amount' => (int) $row->total])->all();

        $paginator = $scope()->orderByDesc('expense_date')->orderByDesc('id')->paginate(self::PAGE_SIZE)->withQueryString();

        return Inertia::render('admin/expenses', [
            'summary' => [
                'month' => $month,
                'monthLabel' => $this->monthLabel($month),
                'total' => (int) $scope()->sum('amount'),
                'count' => $scope()->count(),
                'breakdown' => $breakdown,
            ],
            'expenses' => [
                'data' => collect($paginator->items())->map(fn (Expense $expense) => [
                    'id' => $expense->id,
                    'date' => $expense->expense_date,
                    'category' => $expense->category->value,
                    'description' => $expense->description,
                    'amount' => $expense->amount,
                ])->values()->all(),
                'page' => [
                    'current' => $paginator->currentPage(),
                    'last' => $paginator->lastPage(),
                    'perPage' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'from' => $paginator->firstItem(),
                    'to' => $paginator->lastItem(),
                ],
            ],
            'filters' => ['month' => $month],
            'categories' => array_map(fn (ExpenseCategory $category) => $category->value, ExpenseCategory::cases()),
            'today' => BusinessDate::today(),
        ]);
    }

    public function store(SaveExpenseRequest $request): RedirectResponse
    {
        $expense = new Expense($request->validated());
        $expense->created_by = $request->user('web')->id;
        $expense->save();

        return back()->with('success', 'Pengeluaran dicatat.');
    }

    public function update(SaveExpenseRequest $request, Expense $expense): RedirectResponse
    {
        $expense->fill($request->validated());
        $expense->updated_by = $request->user('web')->id;
        $expense->save();

        return back()->with('success', 'Pengeluaran diperbarui.');
    }

    public function destroy(ReasonRequest $request, Expense $expense): RedirectResponse
    {
        $expense->forceFill([
            'deleted_at' => now(),
            'deleted_by' => $request->user('web')->id,
            'deletion_reason' => $request->string('reason')->toString(),
        ])->save();

        return back()->with('success', 'Pengeluaran dihapus.');
    }

    private function monthLabel(string $month): string
    {
        $names = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        return $names[(int) substr($month, 5, 2) - 1].' '.substr($month, 0, 4);
    }
}
