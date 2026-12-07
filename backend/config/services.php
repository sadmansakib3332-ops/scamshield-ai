<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'groq' => [
        'api_key' => env('GROQ_API_KEY'),
        'base_url' => env('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
        'guard_model' => env('GROQ_GUARD_MODEL', 'meta-llama/llama-prompt-guard-2-86m'),
        'primary_model' => env('GROQ_PRIMARY_MODEL', 'openai/gpt-oss-120b'),
        'fallback_model' => env('GROQ_FALLBACK_MODEL', 'openai/gpt-oss-20b'),
        'timeout' => (int) env('GROQ_TIMEOUT', 15),
    ],

    'google_safe_browsing' => [
        'api_key' => env('GOOGLE_SAFE_BROWSING_API_KEY'),
        'enabled' => filter_var(env('SAFE_BROWSING_ENABLED', true), FILTER_VALIDATE_BOOL),
        'timeout' => 4,
    ],

    'threat_feeds' => [
        'phishtank_url' => env('PHISHTANK_FEED_URL'),
        'openphish_url' => env('OPENPHISH_FEED_URL', 'https://openphish.com/feed.txt'),
    ],

];
