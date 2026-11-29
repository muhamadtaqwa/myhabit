<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_profile_and_password_and_delete_account(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('oldpassword'),
        ]);
        Sanctum::actingAs($user);

        // Update profile
        $this->patchJson('/api/v1/profile', [
            'name' => 'Nama Baru',
            'email' => 'baru@example.com',
        ])->assertOk()
          ->assertJsonPath('user.name', 'Nama Baru');

        $this->assertNull($user->fresh()->email_verified_at);

        // Update password fails with wrong current_password
        $this->putJson('/api/v1/profile/password', [
            'current_password' => 'wrong',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertStatus(422);

        // Update password succeeds
        $this->putJson('/api/v1/profile/password', [
            'current_password' => 'oldpassword',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertOk();

        $this->assertTrue(Hash::check('newpassword123', $user->fresh()->password));

        // Delete account
        $this->deleteJson('/api/v1/profile', [
            'password' => 'newpassword123',
        ])->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }
}
