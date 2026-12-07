<?php

namespace Tests\Unit;

use App\Services\Scanner\PiiMaskingService;
use App\Services\Scanner\UrlExtractorAndHeuristicService;
use PHPUnit\Framework\TestCase;

class ScannerHeuristicsTest extends TestCase
{
    public function test_masks_bangladeshi_and_international_phone_numbers_otps_emails_and_accounts(): void
    {
        $masker = new PiiMaskingService;

        $bdText = 'আপনার বিকাশ বন্ধ হবে। পিন: 4589 এবং OTP 654321 পাঠান +8801712345678 অথবা 01812345678 নম্বরে।';
        $maskedBd = $masker->mask($bdText);

        $this->assertStringNotContainsString('01712345678', $maskedBd);
        $this->assertStringNotContainsString('01812345678', $maskedBd);
        $this->assertStringNotContainsString('654321', $maskedBd);
        $this->assertStringNotContainsString('4589', $maskedBd);
        $this->assertStringContainsString('[REDACTED_PHONE]', $maskedBd);
        $this->assertStringContainsString('[REDACTED_OTP]', $maskedBd);

        $enText = 'Contact user@example.com about card 4532 1234 5678 9012 or call +1 555-234-5678.';
        $maskedEn = $masker->mask($enText);

        $this->assertStringContainsString('[REDACTED_EMAIL]', $maskedEn);
        $this->assertStringContainsString('[REDACTED_ACCOUNT]', $maskedEn);
        $this->assertStringContainsString('[REDACTED_PHONE]', $maskedEn);
    }

    public function test_extracts_canonicalizes_hashes_and_scores_lexical_phishing_signals(): void
    {
        $service = new UrlExtractorAndHeuristicService;

        $result = $service->analyze('Pay now at HTTP://WWW.bKash-Verify.XYZ/login?ref=1.');

        $this->assertSame(['http://www.bkash-verify.xyz/login?ref=1'], $result['extracted_urls']);
        $this->assertGreaterThanOrEqual(65, $result['heuristic_score']);
        $this->assertSame('high', $result['heuristic_risk']);
        $this->assertNotEmpty($result['hashes']);

        foreach ($result['hashes'] as $hash) {
            $this->assertSame(64, strlen($hash));
        }
    }

    public function test_detects_ip_punycode_and_at_redirector_patterns(): void
    {
        $service = new UrlExtractorAndHeuristicService;

        $ipAnalysis = $service->analyze('Open http://192.168.10.5/verify');
        $this->assertGreaterThanOrEqual(30, $ipAnalysis['heuristic_score']);

        $punycodeAnalysis = $service->analyze('Visit https://xn--bksh-5qa.com/auth');
        $this->assertGreaterThanOrEqual(30, $punycodeAnalysis['heuristic_score']);

        $atAnalysis = $service->analyze('Login https://trusted.com@evil-login.tk/steal');
        $this->assertSame('high', $atAnalysis['heuristic_risk']);
    }
}
