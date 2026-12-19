<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One row per "##" section of resources/knowledge/*.md, with its embedding.
        Schema::create('knowledge_chunks', function (Blueprint $table) {
            $table->id();
            $table->string('source', 120);
            $table->string('heading', 200);
            $table->text('content');
            $table->char('hash', 64)->index();
            $table->string('embed_model', 120);
            $table->longText('embedding');
            $table->timestamps();
        });

        // Anonymous log of visitor questions: no IP, no answers, pruned after 90 days.
        Schema::create('minihr_questions', function (Blueprint $table) {
            $table->id();
            $table->text('question');
            $table->float('top_score')->nullable();
            $table->boolean('matched')->default(false);
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('minihr_questions');
        Schema::dropIfExists('knowledge_chunks');
    }
};
