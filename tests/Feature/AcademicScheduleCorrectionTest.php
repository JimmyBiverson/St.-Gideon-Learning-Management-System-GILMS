<?php

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Models\StudentFeeCharge;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->school = Institution::factory()->create(['academic_level' => 'primary']);
    $this->admin = User::factory()->create(['role' => 'admin', 'status' => 1]);
    $this->student = User::factory()->create(['role' => 'student', 'status' => 1]);
    foreach ([$this->admin, $this->student] as $member) {
        $member->institutionMemberships()->firstOrCreate(['institution_id' => $this->school->id], ['status' => 'active', 'is_default' => true]);
    }
    $this->period = AcademicPeriod::factory()->create([
        'institution_id' => $this->school->id, 'level' => 'primary', 'name' => 'Draft Term 1',
        'starts_on' => '2027-01-20', 'ends_on' => '2027-04-01',
    ]);
    $group = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $this->school->id, 'level_snapshot' => 'primary', 'group_type' => 'class',
    ]);
    $this->assignment = InstitutionTeachingAssignment::factory()->create([
        'institution_id' => $this->school->id, 'academic_period_id' => $this->period->id, 'academic_group_id' => $group->id,
        'teacher_user_id' => $this->admin->id, 'assigned_by' => $this->admin->id,
        'period_name_snapshot' => $this->period->name, 'level_snapshot' => 'primary',
    ]);
});

it('corrects the schedule and deletes an unused period even when teaching assignments were copied', function () {
    $url = "/dashboard/school-academics/periods/{$this->period->id}";
    $updated = ['name' => 'Term I', 'academic_year' => '2027', 'starts_on' => '2027-01-25', 'ends_on' => '2027-04-01'];
    $this->actingAs($student = $this->student)->putJson($url, $updated)->assertForbidden();
    $this->actingAs($this->admin)->putJson($url, [...$updated, 'ends_on' => '2027-01-01'])
        ->assertUnprocessable()->assertJsonValidationErrors('ends_on');
    $this->put($url, $updated)->assertSessionHasNoErrors();
    expect($this->period->fresh()->name)->toBe('Term I')
        ->and($this->period->fresh()->starts_on->toDateString())->toBe('2027-01-25')
        ->and($this->assignment->fresh()->period_name_snapshot)->toBe('Term I');
    $this->delete($url)->assertSessionHas('success');
    $this->assertModelMissing($this->period);
    $this->assertModelMissing($this->assignment);
    $this->assertModelExists($student);
});

it('preserves fee and school records when a period has been used', function () {
    $charge = StudentFeeCharge::factory()->create([
        'institution_id' => $this->school->id, 'student_id' => $this->student->id, 'academic_period_id' => $this->period->id,
    ]);
    $url = "/dashboard/school-academics/periods/{$this->period->id}";
    $this->actingAs($this->admin)->deleteJson($url)->assertUnprocessable()->assertJsonValidationErrors('period');
    $data = ['name' => 'Corrected Term I', 'academic_year' => '2027', 'starts_on' => '2027-01-20', 'ends_on' => '2027-04-01'];
    $this->putJson($url, [...$data, 'starts_on' => '2027-02-01'])->assertUnprocessable()->assertJsonValidationErrors('starts_on');
    $this->put($url, $data)->assertSessionHasNoErrors();
    expect($this->period->fresh()->name)->toBe('Corrected Term I');
    $this->assertModelExists($charge);
    $foreign = AcademicPeriod::factory()->create(['institution_id' => Institution::factory()->create()->id]);
    $this->deleteJson("/dashboard/school-academics/periods/{$foreign->id}")->assertNotFound();
});

it('reschedules and removes an unused physical exam before allowing the period to be deleted', function () {
    $exam = InstitutionPhysicalExam::create([
        'institution_id' => $this->school->id, 'teaching_assignment_id' => $this->assignment->id,
        'created_by' => $this->admin->id, 'title' => 'MOT', 'maximum_score' => 100, 'scheduled_on' => '2027-02-01', 'instructions' => 'Bring a pen.',
        'assessment_code' => 'MOT',
    ]);
    $periodUrl = "/dashboard/school-academics/periods/{$this->period->id}";
    $examUrl = "/dashboard/school-academics/physical-exams/{$exam->id}";
    $this->actingAs($this->admin)->deleteJson($periodUrl)->assertUnprocessable()->assertJsonValidationErrors('period');
    $this->put($examUrl, ['exam_date' => '2027-02-02', 'exam_instructions' => ''])->assertSessionHasNoErrors();
    expect($exam->fresh()->scheduled_on->toDateString())->toBe('2027-02-02')
        ->and($exam->fresh()->instructions)->toBeNull()
        ->and($exam->fresh()->assessment_code)->toBe('MOT');
    $this->delete($examUrl)->assertSessionHas('success');
    $this->assertModelMissing($exam);
    $this->delete($periodUrl)->assertSessionHas('success');
});
