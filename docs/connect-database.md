# Connect Your Database: MySQL 8.0 + Laravel Eloquent

- **Database Client:** Laravel Eloquent ORM + PHP `pdo_mysql` (`MySQL 8.0+`) — native to Laravel with built-in migrations, parameterized bindings, JSON column casting, and atomic transactions.

---

## 1. Environment Variables (`backend/.env.example`)

Never commit real credentials. Add these keys to `backend/.env.example`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=scamshield_ai
DB_USERNAME=root
DB_PASSWORD=
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
MYSQL_ATTR_SSL_CA=
```

---

## 2. Schema, Relations & Hot-Query Indexes

All tables use `utf8mb4_unicode_ci` to support full multilingual Unicode (English, Bengali, emojis, international domains). Long URLs/payloads are indexed via fixed-length `CHAR(64)` SHA-256 hashes to stay well under InnoDB's `3072-byte` key limit.

| Table | Key Columns & Types | Relations | Hot-Query Indexes |
|---|---|---|---|
| **`users`** | `id` BIGINT PK, `name` VARCHAR(120), `email` VARCHAR(191) UNIQUE, `password` VARCHAR(255), `role` ENUM(`user`,`admin`) DEFAULT `user`, `is_active` BOOLEAN DEFAULT `true`, `timestamps` | `hasMany(Scan)`, `hasMany(ScamReport)` | `UNIQUE(email)`, `INDEX(role, is_active)` |
| **`personal_access_tokens`** | Sanctum default (`tokenable_type`, `tokenable_id`, `name`, `token` CHAR(64) UNIQUE, `abilities` TEXT, `expires_at`) | Morphs to `User` | `UNIQUE(token)`, `INDEX(tokenable_type, tokenable_id)` |
| **`scans`** | `id` BIGINT PK, `user_id` BIGINT FK, `input_type` ENUM(`url`,`text`,`email`,`mixed`), `sanitized_content` TEXT, `extracted_urls` JSON, `detected_language` VARCHAR(32), `risk_level` ENUM(`low`,`medium`,`high`), `confidence_score` TINYINT UNSIGNED, `scam_category` VARCHAR(64), `explanation` TEXT, `red_flags` JSON, `recommended_actions` JSON, `detection_sources` JSON, `deterministic_override` BOOLEAN, `prompt_injection_flagged` BOOLEAN, `expires_at` TIMESTAMP, `timestamps` | `belongsTo(User)` (`onDelete('cascade')`) | `INDEX(user_id, created_at)`, `INDEX(expires_at)`, `INDEX(risk_level)` |
| **`scan_caches`** | `id` BIGINT PK, `payload_hash` CHAR(64) UNIQUE, `input_type` ENUM(`url`,`text`,`email`,`mixed`), `detected_language` VARCHAR(32), `verdict_payload` JSON, `expires_at` TIMESTAMP, `timestamps` | Standalone cache | `UNIQUE(payload_hash)`, `INDEX(expires_at)` |
| **`threat_indicators`** | `id` BIGINT PK, `indicator_type` ENUM(`url`,`domain`), `raw_value` TEXT, `indicator_hash` CHAR(64) UNIQUE, `source` ENUM(`phishtank`,`openphish`,`google_safe_browsing`,`community_approved`,`admin_manual`), `severity` ENUM(`medium`,`high`), `is_active` BOOLEAN DEFAULT `true`, `last_seen_at` TIMESTAMP, `timestamps` | Standalone threat store | `UNIQUE(indicator_hash)`, `INDEX(is_active, source)` |
| **`scam_reports`** | `id` BIGINT PK, `user_id` BIGINT FK, `scan_id` BIGINT NULLABLE FK, `report_type` ENUM(`url`,`message`,`email`), `sanitized_payload` TEXT, `extracted_url` TEXT NULLABLE, `indicator_hash` CHAR(64) NULLABLE, `user_notes` TEXT NULLABLE, `status` ENUM(`pending`,`approved`,`rejected`) DEFAULT `pending`, `reviewed_by` BIGINT NULLABLE FK, `reviewed_at` TIMESTAMP NULLABLE, `admin_notes` TEXT NULLABLE, `timestamps` | `belongsTo(User)`, `belongsTo(Scan)` (`nullOnDelete`), `belongsTo(User, 'reviewed_by')` | `INDEX(status, created_at)`, `INDEX(user_id)`, `INDEX(indicator_hash)` |

---

## 3. Migrations & Rollbacks

Run all migrations:
```bash
cd backend && php artisan migrate
```

Each migration implements an explicit reversible `down()` method:
- `2026_12_07_000002_create_scans_table.php` -> `down(): Schema::dropIfExists('scans');`
- `2026_12_07_000003_create_scan_caches_table.php` -> `down(): Schema::dropIfExists('scan_caches');`
- `2026_12_07_000004_create_threat_indicators_table.php` -> `down(): Schema::dropIfExists('threat_indicators');`
- `2026_12_07_000005_create_scam_reports_table.php` -> `down(): Schema::dropIfExists('scam_reports');`

Rollback latest migration batch:
```bash
cd backend && php artisan migrate:rollback --step=1
```

---

## 4. Typed Query Helpers (One Repository per Table)

Controllers and services never scatter raw SQL; all queries go through typed repositories in `backend/app/Repositories/`:
- `UserRepository.php` — `findByEmail(string $email): ?User`, `paginateWithScanCounts(?string $search): LengthAwarePaginator`
- `ScanRepository.php` — `createForUser(User $user, array $attributes): Scan`, `paginateActiveForUser(int $userId, array $filters): LengthAwarePaginator` (always enforces `where('expires_at', '>', now())`), `deleteExpired(): int`
- `ScanCacheRepository.php` — `findValidByHash(string $payloadHash): ?ScanCache`, `upsertCache(string $payloadHash, array $payload, int $ttlHours = 12): ScanCache`
- `ThreatIndicatorRepository.php` — `findActiveByHashes(array $hashes): Collection`, `upsertIndicator(array $data): ThreatIndicator`
- `ScamReportRepository.php` — `createReport(User $user, array $data): ScamReport`, `paginateByStatus(?string $status): LengthAwarePaginator`

---

## 5. Access Rules & Connection Tuning

- **Ownership Scoping:** `ScanPolicy` enforces `$user->id === $scan->user_id` for viewing and deleting scans; `EnsureUserIsAdmin` restricts `/api/v1/admin/*` to `$user->role === 'admin'`.
- **Connection Pooling / Tuning:** Configure `PDO::ATTR_TIMEOUT => 5` in `backend/config/database.php` and keep `DB_PERSISTENT=false` on Render web workers to avoid stale MySQL connection resets across container restarts.

---

## 6. Verification Proof (Seed & Read Back)

```bash
cd backend && php artisan tinker --execute="
\$indicator = App\Models\ThreatIndicator::updateOrCreate(
    ['indicator_hash' => hash('sha256', 'http://login-bkash-verify.xyz')],
    ['indicator_type' => 'url', 'raw_value' => 'http://login-bkash-verify.xyz', 'source' => 'admin_manual', 'severity' => 'high', 'is_active' => true, 'last_seen_at' => now()]
);
echo json_encode(App\Models\ThreatIndicator::find(\$indicator->id)->only(['id', 'indicator_type', 'source', 'severity']), JSON_PRETTY_PRINT);
"
```

**Expected Output:**
```json
{
    "id": 1,
    "indicator_type": "url",
    "source": "admin_manual",
    "severity": "high"
}
```
