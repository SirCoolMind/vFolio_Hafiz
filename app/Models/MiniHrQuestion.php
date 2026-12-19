<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Anonymous log of a visitor question (no IP, no answer), kept 90 days.
 */
class MiniHrQuestion extends Model
{
    protected $table = 'minihr_questions';

    public const UPDATED_AT = null;

    protected $fillable = ['question', 'top_score', 'matched'];

    protected function casts(): array
    {
        return ['matched' => 'boolean', 'top_score' => 'float'];
    }
}
