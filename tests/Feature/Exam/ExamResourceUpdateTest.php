<?php

use Modules\Exam\Models\ExamResource;
use Modules\Exam\Services\ExamResourceService;

it('keeps the saved worksheet when a teacher edits its title without uploading another file', function () {
    $worksheet = Mockery::mock(ExamResource::class)->makePartial();
    $worksheet->resource = '/storage/lessons/worksheet.pdf';
    $worksheet->type = 'document';
    $worksheet->shouldReceive('update')->once()->with([
        'type' => 'document',
        'title' => 'Holiday work',
        'resource' => '/storage/lessons/worksheet.pdf',
    ])->andReturn(true);

    expect(app(ExamResourceService::class)->resourceUpdate($worksheet, [
        'title' => 'Holiday work', 'type' => 'document', 'resource' => '',
    ]))->toBeTrue();
});
