<?php

namespace App\Services\MiniHr;

use App\Models\KnowledgeChunk;
use Illuminate\Support\Collection;

/**
 * Finds the knowledge sections closest to a question. The knowledge base is a
 * few dozen sections, so cosine similarity in PHP over every row is ~1 ms.
 */
class Retriever
{
    public function __construct(private AiClient $ai) {}

    /**
     * @return array{chunks: Collection<int, KnowledgeChunk>, sources: list<string>, top_score: ?float}
     */
    public function retrieve(string $query): array
    {
        $config = config('minihr.knowledge');
        $all = KnowledgeChunk::query()->where('embed_model', config('minihr.embed.model'))->get();

        $template = config('minihr.embed.query_template');
        [$vector] = $this->ai->embed([str_replace('{text}', $query, $template)]);

        $scored = $all
            ->map(fn (KnowledgeChunk $chunk) => [$chunk, self::cosine($vector, $chunk->vector())])
            ->sortByDesc(fn ($pair) => $pair[1])
            ->values();

        $retrieved = $scored
            ->filter(fn ($pair) => $pair[1] >= $config['min_score'])
            ->take($config['top_k']);

        $pinned = $all->filter(fn (KnowledgeChunk $chunk) => in_array($chunk->source, $config['pinned'], true));

        // Pinned sections first, then retrieved ones by relevance, without duplicates.
        $chunks = $pinned
            ->concat($retrieved->map(fn ($pair) => $pair[0]))
            ->unique('id')
            ->values();

        // Source chips only for sections nearly as relevant as the best match.
        $best = $retrieved->first()[1] ?? 0;
        $sources = $retrieved
            ->filter(fn ($pair) => $pair[1] >= $best - $config['source_margin'])
            ->take($config['max_sources'])
            ->map(fn ($pair) => $pair[0]->heading)
            ->values()
            ->all();

        return [
            'chunks' => $chunks,
            'sources' => $sources,
            'top_score' => $scored->isEmpty() ? null : round($scored[0][1], 4),
        ];
    }

    /**
     * @param  list<float>  $a
     * @param  list<float>  $b
     */
    public static function cosine(array $a, array $b): float
    {
        $dot = $na = $nb = 0.0;
        $n = min(count($a), count($b));

        for ($i = 0; $i < $n; $i++) {
            $dot += $a[$i] * $b[$i];
            $na += $a[$i] * $a[$i];
            $nb += $b[$i] * $b[$i];
        }

        return ($na > 0 && $nb > 0) ? $dot / (sqrt($na) * sqrt($nb)) : 0.0;
    }
}
