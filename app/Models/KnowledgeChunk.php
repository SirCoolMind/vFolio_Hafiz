<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One "##" section of resources/knowledge/*.md with its embedding.
 */
class KnowledgeChunk extends Model
{
    protected $fillable = ['source', 'heading', 'content', 'hash', 'embed_model', 'embedding'];

    /** @var list<float>|null */
    private ?array $decoded = null;

    /**
     * @return list<float>
     */
    public function vector(): array
    {
        return $this->decoded ??= json_decode($this->embedding, true) ?: [];
    }
}
