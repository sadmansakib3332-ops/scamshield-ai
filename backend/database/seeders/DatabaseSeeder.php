<?php

namespace Database\Seeders;

use App\Models\ThreatIndicator;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@scamshield.local'],
            [
                'name' => 'ScamShield Admin',
                'password' => Hash::make('ScamShield123!'),
                'role' => 'admin',
                'is_active' => true,
            ],
        );

        User::updateOrCreate(
            ['email' => 'user@scamshield.local'],
            [
                'name' => 'Demo User',
                'password' => Hash::make('ScamShield123!'),
                'role' => 'user',
                'is_active' => true,
            ],
        );

        $indicators = [
            ['domain', 'bkash-verify.support', 'community_approved', 'high'],
            ['domain', 'bkash-pin-update.xyz', 'phishtank', 'high'],
            ['domain', 'nagad-reward-claim.top', 'openphish', 'high'],
            ['domain', 'rocket-dbbl-kyc.click', 'phishtank', 'high'],
            ['domain', 'bdpost-fee.xyz', 'openphish', 'high'],
            ['domain', 'sundarban-parcel-fee.tk', 'phishtank', 'high'],
            ['domain', 'delivery-update.support', 'community_approved', 'high'],
            ['domain', 'dhl-customs-clearance.buzz', 'openphish', 'high'],
            ['domain', 'fedex-redelivery-bd.xyz', 'phishtank', 'high'],
            ['domain', 'account-verification.support', 'admin_manual', 'high'],
            ['domain', 'login-bkash-verify.xyz', 'admin_manual', 'high'],
            ['domain', 'paypa1-resolution-center.top', 'phishtank', 'high'],
            ['domain', 'micros0ft-security-alert.click', 'openphish', 'high'],
            ['domain', 'amaz0n-billing-verify.xyz', 'phishtank', 'high'],
            ['domain', 'g00gle-drive-auth.tk', 'openphish', 'high'],
            ['domain', 'dutch-bangla-bonus.buzz', 'phishtank', 'high'],
            ['domain', 'sonali-bank-kyc.xyz', 'openphish', 'medium'],
            ['domain', 'crypto-airdrop-claim24.top', 'phishtank', 'medium'],
            ['url', 'http://bdpost-fee.xyz/pay', 'admin_manual', 'high'],
            ['url', 'https://bkash-verify.support/login', 'community_approved', 'high'],
        ];

        foreach ($indicators as [$type, $value, $source, $severity]) {
            $canonical = strtolower($value);
            ThreatIndicator::updateOrCreate(
                ['indicator_hash' => hash('sha256', $canonical)],
                [
                    'indicator_type' => $type,
                    'raw_value' => $canonical,
                    'source' => $source,
                    'severity' => $severity,
                    'is_active' => true,
                    'last_seen_at' => now(),
                ],
            );
        }
    }
}
