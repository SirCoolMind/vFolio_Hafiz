<?php

namespace App\Http\Controllers;

use App\Models\MiniHrQuestion;
use App\Services\MiniHr\AiClient;
use App\Services\MiniHr\Prompt;
use App\Services\MiniHr\Retriever;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * POST /minihr/chat: answers a question about Hafiz's career.
 *
 * The browser keeps the conversation (localStorage) and sends it with every
 * question. Replies stream as server-sent events when the request accepts
 * text/event-stream, otherwise come back as one JSON response.
 */
class MiniHrController extends Controller
{
    public function __construct(private AiClient $ai, private Retriever $retriever) {}

    public function chat(Request $request): Response
    {
        abort_unless(config('minihr.enabled'), 404);

        $limits = config('minihr.limits');

        $data = $request->validate([
            'messages' => ['required', 'array', 'min:1', 'max:'.($limits['questions_per_chat'] * 4)],
            'messages.*.role' => ['required', 'in:user,assistant'],
            'messages.*.content' => ['required', 'string', 'max:6000'],
        ]);

        $messages = array_map(fn ($m) => ['role' => $m['role'], 'content' => trim($m['content'])], $data['messages']);
        $question = end($messages);

        if ($question['role'] !== 'user' || $question['content'] === '') {
            return $this->error('invalid', 'The last message must be your question.', 422);
        }
        if (mb_strlen($question['content']) > $limits['question_max_chars']) {
            return $this->error('too_long', 'Please keep your question under '.$limits['question_max_chars'].' characters.', 422);
        }

        $asked = count(array_filter($messages, fn ($m) => $m['role'] === 'user'));
        if ($asked > $limits['questions_per_chat']) {
            return $this->error('chat_limit', 'This chat has reached its '.$limits['questions_per_chat'].'-question limit. Start a new chat to keep asking.', 422);
        }

        if ($limited = $this->throttle($request)) {
            return $limited;
        }

        // Follow-ups like "and before that?" need the previous question to find the right facts.
        $userTurns = array_values(array_filter($messages, fn ($m) => $m['role'] === 'user'));
        $query = count($userTurns) > 1
            ? $userTurns[count($userTurns) - 2]['content']."\n".$question['content']
            : $question['content'];

        try {
            $found = $this->retriever->retrieve($query);
        } catch (Throwable $e) {
            Log::warning('Mini-HR retrieval failed: '.$e->getMessage());

            return $this->error('offline', 'Mini-HR is offline right now.', 503);
        }

        $this->logQuestion($question['content'], $found['top_score']);

        $history = array_slice(array_slice($messages, 0, -1), -$limits['history_messages']);
        $prompt = [
            ['role' => 'system', 'content' => Prompt::system($found['chunks'])],
            ...$history,
            $question,
        ];

        if (str_contains($request->header('Accept', ''), 'text/event-stream')) {
            return $this->stream($prompt, $found['sources'], $question['content']);
        }

        try {
            $answer = $this->ai->streamChat($prompt, fn () => null);
        } catch (Throwable $e) {
            Log::warning('Mini-HR chat failed: '.$e->getMessage());

            return $this->error('offline', 'Mini-HR is offline right now.', 503);
        }

        return response()->json([
            'answer' => trim($answer),
            'sources' => $found['sources'],
            'contact' => $this->wantsContact($question['content'], $answer) ? $this->contact() : null,
        ]);
    }

    /**
     * @param  list<array{role: string, content: string}>  $prompt
     * @param  list<string>  $sources
     */
    private function stream(array $prompt, array $sources, string $question): Response
    {
        return response()->stream(function () use ($prompt, $sources, $question) {
            $send = function (string $event, array $data) {
                echo "event: {$event}\ndata: ".json_encode($data, JSON_UNESCAPED_UNICODE)."\n\n";
                if (ob_get_level() > 0) {
                    ob_flush();
                }
                flush();
            };

            $send('meta', ['sources' => $sources]);

            try {
                $answer = $this->ai->streamChat($prompt, fn (string $text) => $send('delta', ['t' => $text]));
            } catch (Throwable $e) {
                Log::warning('Mini-HR chat failed: '.$e->getMessage());
                $send('error', ['code' => 'offline', 'message' => 'Mini-HR is offline right now.', 'contact' => $this->contact()]);

                return;
            }

            $send('done', [
                'contact' => $this->wantsContact($question, $answer) ? $this->contact() : null,
            ]);
        }, 200, [
            'Content-Type' => 'text/event-stream; charset=UTF-8',
            'Cache-Control' => 'no-cache, no-transform',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    /**
     * Per-IP limits: a short burst limit and a daily cap that protects the API bill.
     */
    private function throttle(Request $request): ?JsonResponse
    {
        $limits = config('minihr.limits');
        $ip = $request->ip();
        $checks = [
            ['minihr:min:'.$ip, $limits['per_minute'], 60, 'rate_minute', 'Slow down a little.'],
            ['minihr:day:'.$ip, $limits['per_day'], 86400, 'rate_day', "You've reached today's question limit."],
        ];

        foreach ($checks as [$key, $max, , $code, $message]) {
            if (RateLimiter::tooManyAttempts($key, $max)) {
                return $this->error($code, $message, 429, ['retry_after' => RateLimiter::availableIn($key)]);
            }
        }

        foreach ($checks as [$key, , $decay]) {
            RateLimiter::hit($key, $decay);
        }

        return null;
    }

    /**
     * Show the contact card when the model placed its marker, or when the visitor
     * plainly asked how to reach Hafiz (a small model sometimes forgets the marker).
     */
    private function wantsContact(string $question, string $answer): bool
    {
        return str_contains($answer, Prompt::CONTACT_MARKER)
            || preg_match('/\b(contact|reach him|phone|call him|e-?mail|whatsapp|hire|interview|hubungi|telefon|emel|temuduga)\b/i', $question) === 1;
    }

    private function logQuestion(string $question, ?float $topScore): void
    {
        try {
            MiniHrQuestion::create([
                'question' => mb_substr($question, 0, 500),
                'top_score' => $topScore,
                'matched' => $topScore !== null && $topScore >= config('minihr.knowledge.min_score'),
            ]);

            if (random_int(1, 50) === 1) {
                MiniHrQuestion::where('created_at', '<', now()->subDays(config('minihr.log_retention_days')))->delete();
            }
        } catch (Throwable $e) {
            Log::warning('Mini-HR question log failed: '.$e->getMessage());
        }
    }

    /**
     * @param  array<string, mixed>  $extra
     */
    private function error(string $code, string $message, int $status, array $extra = []): JsonResponse
    {
        $withContact = in_array($code, ['offline', 'rate_day'], true);

        return response()->json(
            ['code' => $code, 'message' => $message] + $extra + ($withContact ? ['contact' => $this->contact()] : []),
            $status,
            $status === 429 ? ['Retry-After' => (string) ($extra['retry_after'] ?? 60)] : [],
        );
    }

    /**
     * @return array{name: string, phone: string, email: string, whatsapp: string}
     */
    private function contact(): array
    {
        $contact = config('minihr.contact');

        return $contact + ['whatsapp' => 'https://wa.me/'.preg_replace('/\D/', '', $contact['phone'])];
    }
}
