<?php

namespace Tests\Feature;

use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_finance_page(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/finance')
            ->assertOk();
    }

    public function test_user_can_create_update_and_delete_transactions(): void
    {
        $user = User::factory()->create();
        $today = Carbon::today()->toDateString();

        // Store income
        $this->actingAs($user)->post('/finance', [
            'type' => 'income',
            'amount' => 500000,
            'category' => 'Gaji',
            'title' => 'Bonus Proyek',
            'transaction_date' => $today,
        ])->assertRedirect();

        $tx = Transaction::where('user_id', $user->id)->first();
        $this->assertNotNull($tx);
        $this->assertEquals(500000, $tx->amount);

        // Update to expense
        $this->actingAs($user)->put("/finance/{$tx->id}", [
            'type' => 'expense',
            'amount' => 75000,
            'category' => 'Makanan & Minuman',
            'title' => 'Makan Malam',
            'transaction_date' => $today,
        ])->assertRedirect();

        $this->assertEquals('expense', $tx->fresh()->type);
        $this->assertEquals(75000, $tx->fresh()->amount);

        // Delete
        $this->actingAs($user)->delete("/finance/{$tx->id}")->assertRedirect();
        $this->assertDatabaseMissing('transactions', ['id' => $tx->id]);
    }

    public function test_user_can_create_and_update_transaction_without_category(): void
    {
        $user = User::factory()->create();
        $today = Carbon::today()->toDateString();

        $this->actingAs($user)->post('/finance', [
            'type' => 'expense',
            'amount' => 35000,
            'title' => 'Kopi & Roti',
            'transaction_date' => $today,
        ])->assertRedirect();

        $tx = Transaction::where('user_id', $user->id)->first();
        $this->assertNotNull($tx);
        $this->assertEquals('Lainnya', $tx->category);
        $this->assertEquals('Kopi & Roti', $tx->title);

        $this->actingAs($user)->put("/finance/{$tx->id}", [
            'type' => 'expense',
            'amount' => 40000,
            'title' => 'Kopi Susu',
            'transaction_date' => $today,
        ])->assertRedirect();

        $this->assertEquals('Lainnya', $tx->fresh()->category);
        $this->assertEquals(40000, $tx->fresh()->amount);
    }

    public function test_user_cannot_modify_other_users_transaction(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $tx = Transaction::create([
            'user_id' => $owner->id,
            'type' => 'expense',
            'amount' => 25000,
            'category' => 'Transportasi',
            'title' => 'Ojek',
            'transaction_date' => Carbon::today()->toDateString(),
        ]);

        $this->actingAs($other)->put("/finance/{$tx->id}", [
            'type' => 'expense',
            'amount' => 1000,
            'category' => 'Lainnya',
            'title' => 'Hacked',
            'transaction_date' => Carbon::today()->toDateString(),
        ])->assertForbidden();

        $this->actingAs($other)->delete("/finance/{$tx->id}")->assertForbidden();
    }
}
