<?php

namespace App\Services\Scanner;

class UrlExtractorAndHeuristicService
{
    /** @var list<string> */
    private const RISKY_TLDS = ['.xyz', '.top', '.click', '.tk', '.buzz', '.gq', '.ml', '.cf', '.ga'];

    /** @var array<string, list<string>> */
    private const PROTECTED_BRANDS = [
        'bkash' => ['bkash.com'],
        'nagad' => ['nagad.com.bd'],
        'rocket' => ['dutchbanglabank.com'],
        'dutch-bangla' => ['dutchbanglabank.com'],
        'paypal' => ['paypal.com'],
        'amazon' => ['amazon.com'],
        'google' => ['google.com'],
        'microsoft' => ['microsoft.com'],
        'dhl' => ['dhl.com'],
        'fedex' => ['fedex.com'],
    ];

    /**
     * Extract URLs without ever fetching them (SSRF-safe), canonicalize, hash with SHA-256,
     * and evaluate lexical phishing heuristics.
     *
     * @return array{
     *     extracted_urls: list<string>,
     *     indicator_entries: list<array{type: string, value: string, hash: string}>,
     *     hashes: list<string>,
     *     heuristic_score: int,
     *     heuristic_risk: string,
     *     flags: list<string>
     * }
     */
    public function analyze(string $sanitizedContent): array
    {
        $extractedUrls = $this->extractUrls($sanitizedContent);
        $entries = [];
        $hashes = [];
        $flags = [];
        $score = 0;

        foreach ($extractedUrls as $url) {
            $canonicalUrl = $this->canonicalizeUrl($url);
            if ($canonicalUrl === null) {
                continue;
            }

            $urlHash = hash('sha256', $canonicalUrl);
            $entries[] = ['type' => 'url', 'value' => $canonicalUrl, 'hash' => $urlHash];
            $hashes[] = $urlHash;

            $parts = parse_url($url);
            $host = is_array($parts) && isset($parts['host']) ? strtolower($parts['host']) : '';
            if ($host !== '') {
                $normalizedHost = (string) preg_replace('/^www\./', '', $host);
                $hostHash = hash('sha256', $normalizedHost);
                $entries[] = ['type' => 'domain', 'value' => $normalizedHost, 'hash' => $hostHash];
                $hashes[] = $hostHash;

                $rootDomain = $this->extractRootDomain($normalizedHost);
                if ($rootDomain !== $normalizedHost) {
                    $rootHash = hash('sha256', $rootDomain);
                    $entries[] = ['type' => 'domain', 'value' => $rootDomain, 'hash' => $rootHash];
                    $hashes[] = $rootHash;
                }

                [$urlScore, $urlFlags] = $this->scoreHostAndUrl($url, $normalizedHost, $parts);
                $score += $urlScore;
                $flags = array_merge($flags, $urlFlags);
            }
        }

        $score = min(100, $score);
        $heuristicRisk = $score >= 65 ? 'high' : ($score >= 30 ? 'medium' : 'low');

        return [
            'extracted_urls' => $extractedUrls,
            'indicator_entries' => $entries,
            'hashes' => array_values(array_unique($hashes)),
            'heuristic_score' => $score,
            'heuristic_risk' => $heuristicRisk,
            'flags' => array_values(array_unique($flags)),
        ];
    }

    /**
     * @return list<string>
     */
    public function extractUrls(string $content): array
    {
        preg_match_all('/(?:https?:\/\/|www\.)[^\s<>"{}|\\^`\[\]]+/iu', $content, $matches);
        $urls = [];

        foreach ($matches[0] as $raw) {
            $clean = rtrim($raw, ".,;!?)']\"");
            if ($clean === '') {
                continue;
            }
            if (stripos($clean, 'www.') === 0) {
                $clean = 'https://'.$clean;
            }
            if (filter_var($clean, FILTER_VALIDATE_URL) !== false) {
                $canonical = $this->canonicalizeUrl($clean);
                $urls[] = $canonical ?? $clean;
            }
        }

        return array_values(array_unique($urls));
    }

    public function canonicalizeUrl(string $url): ?string
    {
        $clean = trim($url);
        if (stripos($clean, 'www.') === 0) {
            $clean = 'https://'.$clean;
        }

        $parts = parse_url($clean);
        if (! is_array($parts) || ! isset($parts['host'])) {
            return null;
        }

        $scheme = strtolower($parts['scheme'] ?? 'https');
        $user = isset($parts['user']) ? $parts['user'].(isset($parts['pass']) ? ':'.$parts['pass'] : '').'@' : '';
        $host = strtolower($parts['host']);
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';
        $path = $parts['path'] ?? '';
        $query = isset($parts['query']) ? '?'.$parts['query'] : '';

        return "{$scheme}://{$user}{$host}{$port}{$path}{$query}";
    }

    public function detectLanguage(string $content): string
    {
        if (preg_match('/[\x{0980}-\x{09FF}]/u', $content) === 1) {
            return 'bn';
        }

        return 'en';
    }

    /**
     * @param  list<string>  $extractedUrls
     */
    public function resolveInputType(string $requestedType, string $sanitizedContent, array $extractedUrls): string
    {
        if (in_array($requestedType, ['url', 'text', 'email'], true)) {
            return $requestedType;
        }

        $trimmed = trim($sanitizedContent);
        if (count($extractedUrls) === 1 && strcasecmp($trimmed, $extractedUrls[0]) === 0) {
            return 'url';
        }

        if (preg_match('/^(?:from|subject|reply-to|to):/im', $trimmed) === 1) {
            return 'email';
        }

        if ($extractedUrls !== []) {
            return 'mixed';
        }

        return 'text';
    }

    /**
     * @param  array<string, mixed>  $parts
     * @return array{0: int, 1: list<string>}
     */
    private function scoreHostAndUrl(string $url, string $host, array $parts): array
    {
        $score = 0;
        $flags = [];

        if (filter_var($host, FILTER_VALIDATE_IP) !== false) {
            $score += 45;
            $flags[] = 'URL uses a raw IP address instead of a domain name';
        }

        if (str_contains($host, 'xn--')) {
            $score += 35;
            $flags[] = 'Internationalized Punycode (xn--) domain detected';
        }

        if (isset($parts['user']) || str_contains($url, '@')) {
            $score += 40;
            $flags[] = 'URL contains an @ credential/redirector symbol';
        }

        foreach (self::RISKY_TLDS as $tld) {
            if (str_ends_with($host, $tld)) {
                $score += 35;
                $flags[] = "High-risk top-level domain ({$tld}) detected";
                break;
            }
        }

        $labels = explode('.', $host);
        if (count($labels) >= 4) {
            $score += 20;
            $flags[] = 'Excessive subdomain nesting in link';
        }

        $primaryLabel = $labels[0];
        foreach (self::PROTECTED_BRANDS as $brand => $officialDomains) {
            $isOfficial = false;
            foreach ($officialDomains as $official) {
                if ($host === $official || str_ends_with($host, '.'.$official)) {
                    $isOfficial = true;
                    break;
                }
            }
            if ($isOfficial) {
                continue;
            }

            if (str_contains($host, $brand)) {
                $score += 45;
                $flags[] = "Domain impersonates or references {$brand} on an unofficial host";
                break;
            }

            if ($primaryLabel !== '' && strlen($primaryLabel) >= 4) {
                $distance = levenshtein($primaryLabel, $brand);
                if ($distance > 0 && $distance <= 2) {
                    $score += 40;
                    $flags[] = "Possible lookalike domain mimicking {$brand}";
                    break;
                }
            }
        }

        return [$score, $flags];
    }

    private function extractRootDomain(string $host): string
    {
        $parts = explode('.', $host);
        $count = count($parts);
        if ($count <= 2) {
            return $host;
        }

        return $parts[$count - 2].'.'.$parts[$count - 1];
    }
}
