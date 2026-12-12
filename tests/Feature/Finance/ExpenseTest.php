<?php

use App\Models\Expense;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\CanonicalDataset;

$payload = ['expense_date' => '2026-12-05', 'category' => 'Polybag', 'amount' => 850000, 'description' => 'Polybag 1000 pcs'];

test('expenses can be created and updated with actors recorded', function () use ($payload) {
    $admin = actingAsAdmin();

    $this->post(route('admin.expenses.store'), $payload)->assertSessionHasNoErrors();
    $expense = Expense::first();
    expect($expense->created_by)->toBe($admin->id);

    $this->put(route('admin.expenses.update', $expense), [...$payload, 'amount' => 900000])->assertSessionHasNoErrors();
    expect($expense->fresh()->amount)->toBe(900000)->and($expense->fresh()->updated_by)->toBe($admin->id);
});

test('expense validation rejects unknown category and non-positive amounts', function () use ($payload) {
    actingAsAdmin();

    $this->post(route('admin.expenses.store'), [...$payload, 'category' => 'Gaji'])->assertSessionHasErrors('category');
    $this->post(route('admin.expenses.store'), [...$payload, 'amount' => 0])->assertSessionHasErrors('amount');
    $this->post(route('admin.expenses.store'), [...$payload, 'description' => ''])->assertSessionHasErrors('description');
});

test('deleting an expense needs a reason, is soft and recoverable by command', function () {
    $admin = actingAsAdmin();
    $expense = Expense::factory()->create(['created_by' => $admin->id]);

    $this->delete(route('admin.expenses.destroy', $expense), [])->assertSessionHasErrors('reason');
    $this->delete(route('admin.expenses.destroy', $expense), ['reason' => 'catatan ganda'])->assertRedirect()->assertSessionHasNoErrors();

    $trashed = Expense::withTrashed()->find($expense->id);
    expect($trashed->trashed())->toBeTrue()->and($trashed->deleted_by)->toBe($admin->id)->and($trashed->deletion_reason)->toBe('catatan ganda');

    $this->artisan('dikafarm:restore-expense', ['id' => $expense->id])->assertSuccessful();
    expect(Expense::find($expense->id))->not->toBeNull()->and(Expense::find($expense->id)->deletion_reason)->toBeNull();
});

test('the expense page summary and table share one query and exclude deleted rows', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->get(route('admin.expenses', ['month' => '2026-12']))->assertInertia(fn (Assert $page) => $page
        ->where('summary.total', 1650000)->where('summary.count', 3)->has('expenses.data', 3));
});
