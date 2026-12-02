<?php

use App\Http\Requests\ChunkInitiateRequest;
use App\Services\LocalFileUploadService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

it('accepts supported office files and rejects executable extensions', function () {
    request()->merge(['filetype' => 'document']);
    $filenameRules = (new ChunkInitiateRequest)->rules()['filename'];

    expect(Validator::make(
        ['filename' => 'assignment.docx'],
        ['filename' => $filenameRules],
    )->passes())->toBeTrue();

    expect(Validator::make(
        ['filename' => 'assignment.php'],
        ['filename' => $filenameRules],
    )->fails())->toBeTrue();
});

it('assembles uploaded chunks once in part order', function () {
    Storage::fake('public');
    $upload = new class
    {
        public string $key = 'lessons/assignment.pdf';

        public int $total_chunks = 2;

        public array $updated = [];

        public function update(array $attributes): void
        {
            $this->updated = $attributes;
        }
    };

    Storage::disk('public')->put($upload->key.'.part1', 'first ');
    Storage::disk('public')->put($upload->key.'.part2', 'second');

    $completed = (new LocalFileUploadService)->completeUpload($upload, [
        ['PartNumber' => 2, 'ETag' => 'second'],
        ['PartNumber' => 1, 'ETag' => 'first'],
    ]);

    expect($completed)->toBeTrue()
        ->and(Storage::disk('public')->get($upload->key))->toBe('first second')
        ->and($upload->updated['status'])->toBe('completed');
});

it('does not complete an upload when a chunk is missing', function () {
    Storage::fake('public');
    $upload = new class
    {
        public string $key = 'lessons/incomplete.pdf';

        public int $total_chunks = 2;

        public array $updated = [];

        public function update(array $attributes): void
        {
            $this->updated = $attributes;
        }
    };

    Storage::disk('public')->put($upload->key.'.part1', 'first');

    expect(fn () => (new LocalFileUploadService)->completeUpload($upload, [
        ['PartNumber' => 1, 'ETag' => 'first'],
        ['PartNumber' => 2, 'ETag' => 'missing'],
    ]))->toThrow(RuntimeException::class, 'chunk 2 is missing');

    Storage::disk('public')->assertMissing($upload->key);
    expect($upload->updated['status'])->toBe('failed');
});
