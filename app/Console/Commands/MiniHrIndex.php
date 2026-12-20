<?php

namespace App\Console\Commands;

use App\Models\KnowledgeChunk;
use App\Services\MiniHr\AiClient;
use App\Services\MiniHr\KnowledgeBase;
use Illuminate\Console\Command;

class MiniHrIndex extends Command
{
    protected $signature = 'minihr:index
        {--fresh : Re-embed every section, not only changed ones}
        {--if-enabled : Do nothing when Mini-HR is disabled (used by the deploy)}';

    protected $description = 'Embed resources/knowledge/*.md into knowledge_chunks for Mini-HR';

    public function handle(KnowledgeBase $knowledge, AiClient $ai): int
    {
        if ($this->option('if-enabled') && ! config('minihr.enabled')) {
            $this->info('Mini-HR is disabled; skipping the index.');

            return self::SUCCESS;
        }

        $model = config('minihr.embed.model');
        $chunks = $knowledge->chunks();

        if ($chunks === []) {
            $this->error('No sections found in '.config('minihr.knowledge.path'));

            return self::FAILURE;
        }

        if ($this->option('fresh')) {
            KnowledgeChunk::query()->delete();
        }

        // Sections whose text and embedding model are unchanged keep their row.
        $existing = KnowledgeChunk::query()->where('embed_model', $model)->pluck('id', 'hash');
        $todo = array_values(array_filter($chunks, fn ($chunk) => ! $existing->has($chunk['hash'])));

        $template = config('minihr.embed.document_template');
        foreach (array_chunk($todo, 16) as $batch) {
            $vectors = $ai->embed(array_map(
                fn ($chunk) => str_replace(['{title}', '{text}'], [$chunk['heading'], $chunk['content']], $template),
                $batch,
            ));

            foreach ($batch as $i => $chunk) {
                KnowledgeChunk::create($chunk + [
                    'embed_model' => $model,
                    'embedding' => json_encode($vectors[$i]),
                ]);
            }
        }

        $removed = KnowledgeChunk::query()
            ->where(fn ($q) => $q->where('embed_model', '!=', $model)->orWhereNotIn('hash', array_column($chunks, 'hash')))
            ->delete();

        $this->info(sprintf(
            '%d sections: %d embedded, %d unchanged, %d removed (model: %s)',
            count($chunks), count($todo), count($chunks) - count($todo), $removed, $model,
        ));

        return self::SUCCESS;
    }
}
