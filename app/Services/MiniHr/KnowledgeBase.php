<?php

namespace App\Services\MiniHr;

use Illuminate\Support\Facades\File;

/**
 * Reads resources/knowledge/*.md into chunks: one per "##" section.
 * HTML comments are dropped, so unfinished answers can wait in a comment.
 */
class KnowledgeBase
{
    /**
     * @return list<array{source: string, heading: string, content: string, hash: string}>
     */
    public function chunks(): array
    {
        $chunks = [];

        foreach (File::glob(config('minihr.knowledge.path').'/*.md') as $path) {
            $source = basename($path);
            // README.md and "_drafts.md"-style files are notes, not knowledge.
            if (strcasecmp($source, 'README.md') === 0 || str_starts_with($source, '_')) {
                continue;
            }

            foreach ($this->parse(File::get($path)) as [$heading, $content]) {
                $chunks[] = [
                    'source' => $source,
                    'heading' => $heading,
                    'content' => $content,
                    'hash' => hash('sha256', $source."\n".$heading."\n".$content),
                ];
            }
        }

        return $chunks;
    }

    /**
     * @return list<array{0: string, 1: string}>
     */
    public function parse(string $markdown): array
    {
        $markdown = preg_replace('/<!--.*?-->/s', '', str_replace("\r\n", "\n", $markdown));
        $sections = [];
        $heading = null;
        $lines = [];

        $close = function () use (&$sections, &$heading, &$lines) {
            $content = trim(implode("\n", $lines));
            if ($heading !== null && $content !== '') {
                $sections[] = [$heading, $content];
            }
            $lines = [];
        };

        foreach (explode("\n", $markdown) as $line) {
            if (preg_match('/^##\s+(.+?)\s*$/', $line, $m)) {
                $close();
                $heading = $m[1];
            } elseif (! preg_match('/^#\s/', $line)) {
                $lines[] = $line;
            }
        }
        $close();

        return $sections;
    }
}
