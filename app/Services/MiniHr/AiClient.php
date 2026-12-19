<?php

namespace App\Services\MiniHr;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Talks to any OpenAI-compatible API (LM Studio, Groq, DeepInfra...).
 * Chat and embeddings have their own URL, model and key in config/minihr.php.
 */
class AiClient
{
    /**
     * Embed a batch of texts. Returns one vector per input, in order.
     *
     * @param  list<string>  $texts
     * @return list<list<float>>
     */
    public function embed(array $texts): array
    {
        $config = config('minihr.embed');

        $response = $this->request($config['url'], $config['key'], $config['timeout'])
            ->post('/embeddings', ['model' => $config['model'], 'input' => array_values($texts)]);

        if ($response->failed()) {
            throw new RuntimeException('Embedding request failed with HTTP '.$response->status());
        }

        $vectors = collect($response->json('data', []))->sortBy('index')->pluck('embedding')->values()->all();

        if (count($vectors) !== count($texts)) {
            throw new RuntimeException('Embedding response has '.count($vectors).' vectors for '.count($texts).' inputs');
        }

        return $vectors;
    }

    /**
     * Stream a chat completion, calling $onDelta with each piece of visible text.
     * Returns the full answer. <think> blocks are dropped in case a provider sends them.
     *
     * @param  list<array{role: string, content: string}>  $messages
     * @param  callable(string): void  $onDelta
     */
    public function streamChat(array $messages, callable $onDelta): string
    {
        $config = config('minihr.chat');

        $response = $this->request($config['url'], $config['key'], $config['timeout'])
            ->withOptions(['stream' => true])
            ->post('/chat/completions', array_merge([
                'model' => $config['model'],
                'messages' => $messages,
                'temperature' => $config['temperature'],
                'max_tokens' => $config['max_tokens'],
                'stream' => true,
            ], $config['extra']));

        if ($response->failed()) {
            throw new RuntimeException('Chat request failed with HTTP '.$response->status());
        }

        $body = $response->toPsrResponse()->getBody();
        $filter = new ThinkFilter;
        $buffer = '';
        $answer = '';

        $emit = function (string $text) use ($filter, $onDelta, &$answer) {
            $visible = $filter->push($text);
            if ($visible !== '') {
                $answer .= $visible;
                $onDelta($visible);
            }
        };

        while (! $body->eof()) {
            $buffer .= $body->read(1024);

            while (($newline = strpos($buffer, "\n")) !== false) {
                $line = trim(substr($buffer, 0, $newline));
                $buffer = substr($buffer, $newline + 1);
                $this->handleLine($line, $emit);
            }
        }
        $this->handleLine(trim($buffer), $emit);

        $rest = $filter->flush();
        if ($rest !== '') {
            $answer .= $rest;
            $onDelta($rest);
        }

        return $answer;
    }

    private function handleLine(string $line, callable $emit): void
    {
        if (! str_starts_with($line, 'data:')) {
            return;
        }

        $data = trim(substr($line, 5));
        if ($data === '' || $data === '[DONE]') {
            return;
        }

        $json = json_decode($data, true);
        if (isset($json['error'])) {
            throw new RuntimeException('Chat stream error: '.json_encode($json['error']));
        }

        // Only "content" is the answer; "reasoning_content" from thinking models is ignored.
        $text = $json['choices'][0]['delta']['content'] ?? $json['choices'][0]['message']['content'] ?? '';
        if (is_string($text) && $text !== '') {
            $emit($text);
        }
    }

    private function request(string $url, ?string $key, int $timeout): PendingRequest
    {
        $request = Http::baseUrl($url)->acceptJson()->asJson()->connectTimeout(5)->timeout($timeout);

        return $key ? $request->withToken($key) : $request;
    }
}
