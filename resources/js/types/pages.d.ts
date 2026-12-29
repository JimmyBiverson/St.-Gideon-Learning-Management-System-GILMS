// pages/course-player
interface CoursePlayerProps extends SharedData {
   type: string;
   course: Course;
   section: CourseSection;
   reviews: Pagination<CourseReview>;
   watching: SectionLesson | SectionQuiz;
   watchHistory: WatchHistory;
   totalContent: number;
   userReview: CourseReview | null;
   totalReviews: CourseTotalReview;
   zoomConfig: ZoomConfigFields;
}

// pages/intro
interface IntroPageProps extends SharedData {
   page: Page;
   type: 'intro' | 'demo';
   customize: boolean;

   courses: Pagination<Course>;
   reviews: Pagination<CourseReview>;

   topCourse: Course;
   topCourses: Course[];
   newCourses: Course[];
   topReviews: CourseReview[];

   instructor: Instructor;
   instructors: Pagination<Instructor>;
   topInstructors: Instructor[];

   topCategories: CourseCategory[];
   categoryTopCourses: CourseCategory[];

   latestCourses: Course[];
   heroCourses: Course[];
   blogs: Blog[];
}

// pages/student/index
interface StudentDashboardProps extends SharedData {
   learnerToday?: string;
   learnerBalance?: { id: number; period: string; balance: number; charged: number };
   latestReport?: { id: number; name: string; available: boolean };
   primaryCatalog?: {
      stages: Record<string, string>;
      stage: string | null;
      class_name: string | null;
      period: { id: number; name: string; ends_on: string } | null;
      next_period: { name: string; starts_on: string } | null;
      subjects: Array<{ id: number; title: string; slug: string; group_id: number; group: string; registered: boolean; needs_purchase: boolean }>;
      revision_terms: Array<{
         id: number;
         name: string;
         group: string;
         level: string;
         year: string;
         subjects: Array<{ id: number; title: string }>;
      }>;
   };
   physicalExams?: Array<{
      id: number; title: string; subject: string; period: string; date: string | null;
      instructions: string | null; maximum_score: string; report_id: number | null;
   }>;
   tab: string;
   status?: string;
   instructor: Instructor;
   courseEnrollments?: CourseEnrollment[];
   examEnrollments?: ExamEnrollment[];
   courseWishlists?: CourseWishlist[];
   examWishlists?: ExamWishlist[];
   productOrders?: ProductOrder[];
   feeStatement?: StudentFeeStatement;
   academicReports?: StudentAcademicReportOverview[];
   hasVerifiedEmail: boolean;
}

interface StudentFeeStatement {
   student_name: string;
   periods: Array<{
      id: number;
      name: string;
      level: string;
      starts_on: string;
      ends_on: string;
   }>;
   selected_period: { id: number; name: string; level: string } | null;
   charges: Array<{
      id: number;
      description: string;
      amount_ugx: number;
      paid_ugx: number;
      balance_ugx: number;
      due_on: string | null;
      period_name: string;
      level: string;
   }>;
   payments: Array<{
      id: number;
      reference: string;
      method: string;
      status: string;
      amount_ugx: number;
      created_at: string | null;
   }>;
   totals: {
      charged_ugx: number;
      paid_ugx: number;
      balance_ugx: number;
      pending_ugx: number;
   };
}

interface StudentAcademicReportOverview {
   id: number;
   period_name: string;
   level: string;
   summary: string | null;
   published_at: string | null;
   access: {
      balance_ugx: number;
      pending_ugx: number;
      accessible: boolean;
      report_balance_limit_ugx?: number | null;
      individual_hold?: boolean;
      physical_results_locked?: boolean;
      exception_expires_at: string | null;
   };
}

interface StudentCourseProps extends SharedData {
   tab: string;
   course: Course;
   modules: CourseSection[];
   live_classes: CourseLiveClass[];
   assignments: CourseAssignment[];
   quizzes: CourseSection[];
   resources: CourseSection[];
   certificate: CourseCertificate | null;
   certificateTemplate: CertificateTemplate | null;
   marksheetTemplate: MarksheetTemplate | null;
   studentMarks: StudentMarks | null;
   watchHistory: WatchHistory;
   completion: CourseCompletion;
   zoomConfig: ZoomConfigFields;
}

interface StudentExamProps extends SharedData {
   tab: string;
   exam: Exam;
   modules: any[];
   questions: ExamQuestion[];
   resources: any[];
   certificateTemplate: CertificateTemplate | null;
   marksheetTemplate: MarksheetTemplate | null;
   studentMarks: any | null;
   attempt: ExamAttempt;
   attempts: ExamAttempt[];
   bestAttempt: ExamAttempt | null;
   resultsHeld?: boolean;
}

// pages/settings/pages
interface PageSelectProps extends SharedData {
   pages: Page[];
   home: Settings<PageFields>;
}

// pages/exams/show
interface ExamPreviewProps extends SharedData {
   tab: string;
   exam: Exam;
   enrollment: ExamEnrollmentStatistics;
   reviews: Pagination<ExamReview>;
   wishlist: ExamWishlist;
   reviewsStatistics: ExamReviewsStatistics;
   instructor: Instructor;
}

interface SystemSettingsProps extends SharedData {
   system: Settings<SystemFields>;
   systemDefaultFields: Partial<
      Pick<SystemFields, 'name' | 'title' | 'keywords' | 'description' | 'slogan'>
   >;
}
