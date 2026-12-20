<?php

/*
| Mini-HR: the "Ask Mini-HR" chat about Hafiz's career.
|
| Chat and embeddings each point at any OpenAI-compatible API, so moving from
| LM Studio to Groq or DeepInfra is a .env change. They are configured
| separately because a chat provider may not offer embeddings (Groq does not).
| Changing the embedding model means re-running: php artisan minihr:index
*/

return [

    'enabled' => (bool) env('MINIHR_ENABLED', false),

    'chat' => [
        'url' => rtrim((string) env('MINIHR_CHAT_URL', 'http://127.0.0.1:1234/v1'), '/'),
        'model' => env('MINIHR_CHAT_MODEL', 'qwen3.5-4b'),
        'key' => env('MINIHR_CHAT_KEY'),
        'temperature' => (float) env('MINIHR_CHAT_TEMPERATURE', 0.3),
        'max_tokens' => (int) env('MINIHR_CHAT_MAX_TOKENS', 450),
        'timeout' => (int) env('MINIHR_CHAT_TIMEOUT', 30),
        // Provider-specific body fields as JSON, e.g. to turn thinking off:
        // Groq: {"reasoning_effort":"none"}  DeepInfra: {"chat_template_kwargs":{"enable_thinking":false}}
        'extra' => json_decode((string) env('MINIHR_CHAT_EXTRA', '{}'), true) ?: [],
    ],

    'embed' => [
        'url' => rtrim((string) env('MINIHR_EMBED_URL', 'http://127.0.0.1:1234/v1'), '/'),
        'model' => env('MINIHR_EMBED_MODEL', 'text-embedding-embeddinggemma-300m'),
        'key' => env('MINIHR_EMBED_KEY'),
        'timeout' => (int) env('MINIHR_EMBED_TIMEOUT', 15),
        // Prompt wrappers the embedding model expects ("\n" in .env becomes a newline).
        // EmbeddingGemma: "task: search result | query: {text}" and "title: {title} | text: {text}"
        // Qwen3-Embedding: "Instruct: <task>\nQuery: {text}" for questions, plain "{title}\n{text}" for documents
        'query_template' => str_replace('\\n', "\n", (string) env('MINIHR_EMBED_QUERY_TEMPLATE', 'task: search result | query: {text}')),
        'document_template' => str_replace('\\n', "\n", (string) env('MINIHR_EMBED_DOCUMENT_TEMPLATE', 'title: {title} | text: {text}')),
    ],

    'knowledge' => [
        'path' => resource_path('knowledge'),
        // Sections from these files are always sent, so name, role and job terms are never missed.
        'pinned' => ['profile.md', 'employment.md'],
        'top_k' => (int) env('MINIHR_TOP_K', 6),
        'min_score' => (float) env('MINIHR_MIN_SCORE', 0.40),
        // How many retrieved sections are shown as source chips under an answer.
        'max_sources' => 3,
        // ...and only those scoring within this margin of the best one.
        'source_margin' => (float) env('MINIHR_SOURCE_MARGIN', 0.06),
    ],

    'limits' => [
        'questions_per_chat' => 10,
        'history_messages' => 6,
        'per_minute' => (int) env('MINIHR_PER_MINUTE', 5),
        'per_day' => (int) env('MINIHR_PER_DAY', 40),
        'question_max_chars' => 500,
    ],

    // Shown in the contact card. The model never writes these itself.
    'contact' => [
        'name' => 'Hafiz',
        'phone' => env('MINIHR_CONTACT_PHONE', '+60192334157'),
        'email' => env('MINIHR_CONTACT_EMAIL', 'hafizcoolman@gmail.com'),
    ],

    // Anonymous question log (question text and retrieval score only, no IP).
    'log_retention_days' => 90,
];
