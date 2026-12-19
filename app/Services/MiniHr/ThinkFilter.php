<?php

namespace App\Services\MiniHr;

/**
 * Removes <think>...</think> blocks from streamed text, even when a tag is
 * split across chunks. Leading whitespace left behind by a block is trimmed.
 */
class ThinkFilter
{
    private string $pending = '';

    private bool $inside = false;

    private bool $started = false;

    public function push(string $chunk): string
    {
        $this->pending .= $chunk;
        $out = '';

        while ($this->pending !== '') {
            $tag = $this->inside ? '</think>' : '<think>';
            $pos = strpos($this->pending, $tag);

            if ($pos !== false) {
                if (! $this->inside) {
                    $out .= substr($this->pending, 0, $pos);
                }
                $this->pending = substr($this->pending, $pos + strlen($tag));
                $this->inside = ! $this->inside;

                continue;
            }

            // Keep a possible partial tag at the end for the next chunk.
            $keep = $this->partialTagLength($this->pending, $tag);
            if (! $this->inside) {
                $out .= substr($this->pending, 0, strlen($this->pending) - $keep);
            }
            $this->pending = $keep ? substr($this->pending, -$keep) : '';
            break;
        }

        return $this->clean($out);
    }

    public function flush(): string
    {
        $rest = $this->inside ? '' : $this->pending;
        $this->pending = '';

        return $this->clean($rest);
    }

    private function clean(string $text): string
    {
        if (! $this->started) {
            $text = ltrim($text);
            $this->started = $text !== '';
        }

        return $text;
    }

    private function partialTagLength(string $text, string $tag): int
    {
        for ($len = min(strlen($tag) - 1, strlen($text)); $len > 0; $len--) {
            if (str_ends_with($text, substr($tag, 0, $len))) {
                return $len;
            }
        }

        return 0;
    }
}
