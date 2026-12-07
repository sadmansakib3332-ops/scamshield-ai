<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class UserRepository
{
    public function findByEmail(string $email): ?User
    {
        return User::query()->where('email', $email)->first();
    }

    /**
     * @param  array{name: string, email: string, password: string, role?: string, is_active?: bool}  $attributes
     */
    public function create(array $attributes): User
    {
        return User::query()->create([
            'name' => $attributes['name'],
            'email' => $attributes['email'],
            'password' => $attributes['password'],
            'role' => $attributes['role'] ?? 'user',
            'is_active' => $attributes['is_active'] ?? true,
        ]);
    }

    /**
     * @return Collection<int, User>
     */
    public function listWithSearch(?string $search = null): Collection
    {
        $query = User::query()->orderBy('id');

        if ($search !== null && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($q) use ($term): void {
                $q->where('name', 'like', $term)
                    ->orWhere('email', 'like', $term);
            });
        }

        return $query->get();
    }

    /**
     * @param  array{is_active?: bool, role?: string}  $changes
     */
    public function updateAccess(User $user, array $changes): User
    {
        $user->fill($changes);
        $user->save();

        return $user;
    }
}
