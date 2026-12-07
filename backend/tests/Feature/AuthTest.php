<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitor_can_register_and_fetch_profile(): void
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Samira Rahman',
            'email' => 'samira@example.com',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ]);

        $register->assertCreated()
            ->assertJsonPath('data.user.email', 'samira@example.com')
            ->assertJsonPath('data.user.role', 'user')
            ->assertJsonPath('data.user.is_active', true);

        $token = (string) $register->json('data.token');
        $this->assertNotSame('', $token);

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'samira@example.com');
    }

    public function test_invalid_credentials_return_401_and_suspended_account_returns_403(): void
    {
        $user = User::factory()->create([
            'email' => 'active@example.com',
            'password' => 'Password123!',
            'is_active' => true,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'WrongPassword!',
        ])->assertStatus(401);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'Password123!',
        ])->assertOk();

        $token = (string) $login->json('data.token');

        $user->is_active = false;
        $user->save();

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertStatus(403);

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'Password123!',
        ])->assertStatus(403);
    }

    public function test_unauthenticated_requests_return_401_and_logout_revokes_token(): void
    {
        $this->getJson('/api/v1/auth/me')->assertStatus(401);
        $this->postJson('/api/v1/scans', ['content' => 'hello'])->assertStatus(401);

        $user = User::factory()->create(['password' => 'Password123!']);
        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
