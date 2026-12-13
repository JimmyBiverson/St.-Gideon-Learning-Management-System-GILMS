<?php

namespace Modules\Course\Http\Controllers;

use App\Enums\PricingType;
use App\Http\Controllers\Controller;
use App\Models\Instructor;
use App\Services\UserService;
use App\Services\InstitutionRoleAccess;
use App\Services\AcademicSubjectCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Modules\Course\Http\Requests\StoreCourseEnrollmentRequest;
use Modules\Course\Models\CourseEnrollment;
use Modules\Course\Services\CourseEnrollmentService;
use Modules\Course\Services\CourseService;

class CourseEnrollmentController extends Controller
{
    public function __construct(
        private UserService $user,
        private CourseService $course,
        private CourseEnrollmentService $courseEnrollment,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $extraParams = [];
        if (! isAdmin()) {
            if ($user->instructor) {
                /** @var Instructor $instructor */
                $instructor = $user->instructor;
                $extraParams = ['instructor_id' => $instructor->id];
            } else {
                $extraParams = ['user_id' => $user->id];
            }
        }

        $data = array_merge($request->all(), [
            'pagination' => true,
            'relations' => ['course:id,title', 'user:id,name,email,photo'],
        ], $extraParams);

        $prices = PricingType::cases();
        $users = $this->user->getUsers(['select' => 'id,name']);
        $courses = $this->course->getCourses(['status' => 'approved', 'select' => 'id,title,thumbnail', 'pagination' => true]);
        $enrollments = $this->courseEnrollment->getEnrollments($data);

        return Inertia::render('Course/dashboard/enrollments/courses', compact('prices', 'users', 'courses', 'enrollments'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCourseEnrollmentRequest $request, InstitutionRoleAccess $access, AcademicSubjectCatalog $catalog)
    {
        $data = $request->validated();
        $actor = $request->user();
        if ($actor->role === 'student') {
            abort_unless((int) $data['user_id'] === $actor->id, 403);
            $courseId = (int) $data['course_id'];
            if ($request->filled('academic_period_id') || $catalog->isSchoolSubject($courseId)) {
                $membership = $access->currentMembership($actor, $request);
                if (! $membership) {
                    throw ValidationException::withMessages(['course_id' => 'Select your school before enrolling in a school subject.']);
                }
                $catalog->enroll($membership, $courseId, $request->integer('academic_period_id') ?: null, $this->courseEnrollment);

                return back()->with('success', 'You are enrolled in this subject for the current term.');
            }
        }
        unset($data['academic_period_id']);
        if (CourseEnrollment::ofUser((int) $data['user_id'])->ofCourse((int) $data['course_id'])->exists()) {
            throw ValidationException::withMessages(['course_id' => 'This user is already enrolled in this course.']);
        }
        $this->courseEnrollment->createCourseEnroll($data);

        return back()->with('success', 'Enrollment is successfully done in this course');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->courseEnrollment->deleteEnrollment($id);

        return back()->with('success', 'Enrollment is successfully deleted');
    }
}
