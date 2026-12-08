<?php

namespace Tests\Feature\Api;

use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FinanceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_crud_transactions_and_get_accurate_balance_summary(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $today = Carbon::today()->toDateString();
        $month = Carbon::today()->format('Y-m');
        $lastMonthDate = Carbon::today()->subMonthNoOverflow()->toDateString();

        // Previous month income (affects all-time balance, not selected month summary)
        $this->postJson('/api/v1/finance', [
            'type' => 'income',
            'amount' => 1000000,
            'category' => 'Gaji',
            'title' => 'Gaji Bulan Lalu',
            'transaction_date' => $lastMonthDate,
        ])->assertCreated();

        // Current month income
        $this->postJson('/api/v1/finance', [
            'type' => 'income',
            'amount' => 300000,
            'category' => 'Bonus & Hadiah',
            'title' => 'Bonus',
            'transaction_date' => $today,
        ])->assertCreated();

        // Current month expense
        $expenseRes = $this->postJson('/api/v1/finance', [
            'type' => 'expense',
            'amount' => 50000,
            'category' => 'Makanan & Minuman',
            'title' => 'Bakso',
            'transaction_date' => $today,
        ])->assertCreated();

        $expenseId = $expenseRes->json('transaction.id');

        // Verify summary for current month
        $this->getJson("/api/v1/finance?month={$month}")
            ->assertOk()
            ->assertJsonPath('summary.balance', 1250000)
            ->assertJsonPath('summary.month_income', 300000)
            ->assertJsonPath('summary.month_expense', 50000)
            ->assertJsonPath('summary.month_net', 250000)
            ->assertJsonCount(2, 'transactions')
            ->assertJsonPath('categoryBreakdown.0.category', 'Makanan & Minuman')
            ->assertJsonPath('categoryBreakdown.0.percentage', 100);

        // Update expense
        $this->putJson("/api/v1/finance/{$expenseId}", [
            'type' => 'expense',
            'amount' => 100000,
            'category' => 'Makanan & Minuman',
            'title' => 'Makan Bersama',
            'transaction_date' => $today,
        ])->assertOk()->assertJsonPath('transaction.amount', 100000);

        // Delete expense
        $this->deleteJson("/api/v1/finance/{$expenseId}")->assertOk();

        $this->getJson("/api/v1/finance?month={$month}")
            ->assertOk()
            ->assertJsonPath('summary.balance', 1300000)
            ->assertJsonPath('summary.month_expense', 0);
    }

    public function test_finance_validation_and_cross_user_isolation(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $tx = Transaction::create([
            'user_id' => $owner->id,
            'type' => 'expense',
            'amount' => 15000,
            'category' => 'Transportasi',
            'title' => 'Parkir',
            'transaction_date' => Carbon::today()->toDateString(),
        ]);

        Sanctum::actingAs($other);

        // Validation error
        $this->postJson('/api/v1/finance', [
            'type' => 'expense',
            'amount' => 0,
            'category' => '',
            'title' => '',
            'transaction_date' => 'not-a-date',
        ])->assertStatus(422)
          ->assertJsonValidationErrors(['amount', 'title', 'transaction_date']);

        // Creating without category succeeds and defaults cleanly
        $this->postJson('/api/v1/finance', [
            'type' => 'expense',
            'amount' => 12000,
            'title' => 'Es Teh',
            'transaction_date' => Carbon::today()->toDateString(),
        ])->assertCreated()->assertJsonPath('transaction.category', 'Lainnya');

        // Cross-user isolation
        $this->putJson("/api/v1/finance/{$tx->id}", [
            'type' => 'expense',
            'amount' => 1000,
            'category' => 'Lainnya',
            'title' => 'Hijack',
            'transaction_date' => Carbon::today()->toDateString(),
        ])->assertForbidden();

        $this->deleteJson("/api/v1/finance/{$tx->id}")->assertForbidden();
    }
}
