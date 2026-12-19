<?php

namespace App\Console\Commands;

use App\Models\MiniHrQuestion;
use Illuminate\Console\Command;

class MiniHrQuestions extends Command
{
    protected $signature = 'minihr:questions
        {--days=30 : How many days back to show}
        {--unmatched : Only questions where no knowledge section was relevant}';

    protected $description = 'List recent anonymous questions asked to Mini-HR';

    public function handle(): int
    {
        $rows = MiniHrQuestion::query()
            ->where('created_at', '>=', now()->subDays((int) $this->option('days')))
            ->when($this->option('unmatched'), fn ($q) => $q->where('matched', false))
            ->latest('created_at')
            ->get();

        if ($rows->isEmpty()) {
            $this->info('No questions in this period.');

            return self::SUCCESS;
        }

        $this->table(
            ['When', 'Match', 'Score', 'Question'],
            $rows->map(fn (MiniHrQuestion $row) => [
                $row->created_at->format('Y-m-d H:i'),
                $row->matched ? 'yes' : 'NO',
                $row->top_score === null ? '-' : number_format($row->top_score, 2),
                mb_strimwidth($row->question, 0, 90, '…'),
            ]),
        );

        $this->line(sprintf('%d questions, %d without a relevant section.', $rows->count(), $rows->where('matched', false)->count()));

        return self::SUCCESS;
    }
}
