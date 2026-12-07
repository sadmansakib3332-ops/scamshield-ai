<?php

namespace App\Services\Scanner;

class PiiMaskingService
{
    /**
     * Mask sensitive PII (emails, phone numbers, account/card numbers, OTP/PIN codes)
     * BEFORE any DB persistence, caching, logging, or external AI API calls.
     */
    public function mask(string $content): string
    {
        // 1. Email addresses
        $masked = (string) preg_replace(
            '/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i',
            '[REDACTED_EMAIL]',
            $content,
        );

        // 2. Bangladeshi (+8801.../01[3-9]...) and explicit international (+E.164) phone numbers
        $masked = (string) preg_replace(
            '/(?<!\w)(?:\+?880[\s\-]?)?0?1[3-9]\d{2}[\s\-]?\d{6}\b|(?<!\w)\+\d[\d ()\-]{7,}\d\b/u',
            '[REDACTED_PHONE]',
            $masked,
        );

        // 3. Bank, card, or MFS account numbers (12-19 digits, or 8+ digits near account terms)
        $masked = (string) preg_replace_callback(
            '/(?<!\+)\b(?:\d{4}[\s\-]?){3,4}\d{1,4}\b/u',
            static function (array $matches): string {
                $digits = preg_replace('/\D/', '', $matches[0]) ?? '';

                return strlen($digits) >= 12 ? '[REDACTED_ACCOUNT]' : $matches[0];
            },
            $masked,
        );
        $masked = (string) preg_replace(
            '/((?:account|acct|a\/c|card|iban|অ্যাকাউন্ট)\s*(?:no|number|#|is|:|=)?\s*)\d[\d\s\-]{6,}\d\b/iu',
            '$1[REDACTED_ACCOUNT]',
            $masked,
        );

        // 4. 4-8 digit OTP / PIN / verification codes near English or Bengali keywords
        $masked = (string) preg_replace(
            '/((?:otp|pin|passcode|verification\s+code|code|পিন|ওটিপি|কোড)\s*(?:is|number|no|:|=|হলো|হল)?\s*)\d{4,8}\b/iu',
            '$1[REDACTED_OTP]',
            $masked,
        );

        // 5. Remaining North American / generic 10-11 digit phone numbers
        $masked = (string) preg_replace(
            '/\b\d{3}[\s\-]\d{3}[\s\-]\d{4}\b|\b\d{10,11}\b/u',
            '[REDACTED_PHONE]',
            $masked,
        );

        return $masked;
    }
}
