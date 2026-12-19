# Mini-HR knowledge base

Everything Mini-HR knows about Hafiz comes from the Markdown files in this folder.

- Each `##` section becomes one searchable chunk. Its heading is the source label shown under answers, so write headings a recruiter would understand.
- Keep one topic per section and repeat the key nouns (company, project name, years) inside it, because each chunk is read on its own.
- HTML comments (`<!-- ... -->`) are ignored, so use them for notes and unfinished answers.
- Never write the phone number or email address here. Mini-HR shows them in a contact card filled from `config/minihr.php`.
- This README is not indexed.

After editing, rebuild the index (only changed sections are re-embedded):

    php artisan minihr:index
