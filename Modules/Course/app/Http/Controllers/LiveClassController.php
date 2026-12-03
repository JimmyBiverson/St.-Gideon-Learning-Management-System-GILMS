<?php

namespace Modules\Course\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Services\NotificationAudienceService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Modules\Course\Http\Requests\StoreLiveClassRequest;
use Modules\Course\Http\Requests\UpdateLiveClassRequest;
use Modules\Course\Models\CourseLiveClass;
use Modules\Course\Services\CoursePlayerService;
use Modules\Course\Services\ZoomLiveService;

class LiveClassController extends Controller
{
    public function __construct(
        private ZoomLiveService $zoomLiveService,
        private CoursePlayerService $coursePlayerService,
        private NotificationAudienceService $notificationAudienceService
    ) {}

    public function index($id)
    {
        $live_class = CourseLiveClass::with('course')->findOrFail($id);
        $watchHistory = $this->coursePlayerService->getWatchHistory(['course_id' => $live_class->course_id]);

        // Always use the embedded SDK approach
        return Inertia::render('Course/course-player/live-class/zoom-live-class', [
            'live_class' => $live_class,
            'watchHistory' => $watchHistory,
            'zoom_sdk_client_id' => $this->zoomLiveService->zoomConfig['zoom_sdk_client_id'] ?? null,
        ]);
    }

    public function store(StoreLiveClassRequest $request)
    {
        $data = $request->validated();
        $data['provider'] = 'zoom';
        $data['class_date_and_time'] = date('Y-m-d\TH:i:s', strtotime($data['class_date_and_time']));

        if ($data['provider'] == 'zoom') {
            foreach (['zoom_client_id', 'zoom_client_secret', 'zoom_account_id', 'zoom_account_email'] as $key) {
                if (blank($this->zoomLiveService->zoomConfig[$key] ?? null)) {
                    return back()->withErrors(['class_topic' => 'Configure the Zoom meeting account in live class settings before scheduling a class.']);
                }
            }
            try {
                $meeting_info = $this->zoomLiveService->createZoomLive($data);
            } catch (\Exception $exception) {
                report($exception);
                return back()->withErrors(['class_topic' => 'Zoom could not schedule the meeting. Check the Zoom connection and try again.']);
            }
            $meeting_info_arr = json_decode($meeting_info, true);

            if (empty($meeting_info_arr['id'])) {
                return back()->with('error', $meeting_info_arr['message'] ?? 'Failed to create Zoom meeting');
            }

            // Store the array, not the JSON string (model has array cast)
            $data['additional_info'] = $meeting_info_arr;
        }

        $live_class = CourseLiveClass::create($data);

        $this->notificationAudienceService->liveClassChanged($live_class, 'scheduled', Auth::user());

        return back()->with('success', 'Live class added successfully');
    }

    public function update(UpdateLiveClassRequest $request, $id)
    {
        $data = $request->validated();
        $data['class_date_and_time'] = date('Y-m-d\TH:i:s', strtotime($data['class_date_and_time']));
        $prevLive = CourseLiveClass::findOrFail($id);

        if ($prevLive->provider == 'zoom') {
            $previous_meeting_info = $prevLive->getAdditionalInfoArray();
            $this->zoomLiveService->updateZoomLive($data, $previous_meeting_info['id']);
            $previous_meeting_info['start_time'] = $data['class_date_and_time'];
            $previous_meeting_info['topic'] = $data['class_topic'];
            $data['additional_info'] = $previous_meeting_info;
        }

        $prevLive->update($data);

        $this->notificationAudienceService->liveClassChanged($prevLive->fresh(), 'updated', Auth::user());

        return back()->with('success', 'Live class updated successfully');
    }

    public function destroy($id)
    {
        $previous_meeting_data = CourseLiveClass::findOrFail($id);

        if ($previous_meeting_data->provider == 'zoom') {
            $meetingInfo = $previous_meeting_data->getAdditionalInfoArray();
            if (isset($meetingInfo['id'])) {
                $this->zoomLiveService->deleteZoomLive($meetingInfo['id']);
            }
        }

        $previous_meeting_data->delete();

        $this->notificationAudienceService->liveClassChanged($previous_meeting_data, 'deleted', Auth::user());

        return back()->with('success', 'Live class deleted successfully');
    }

    /**
     * Generate Zoom SDK signature for frontend
     */
    public function signature($meetingId)
    {
        try {
            $liveClass = CourseLiveClass::find($meetingId);

            if (! $liveClass) {
                return response()->json(['error' => 'Live class not found'], 404);
            }

            // Check if user is host (instructor)
            $user = Auth::user();
            $isHost = $user->role === 'admin' || ($user->role === 'instructor' && $user->instructor_id === $liveClass->course->instructor_id) ? 1 : 0;

            // Get meeting info using the helper method
            $meetingInfo = $liveClass->getAdditionalInfoArray();

            if (! $meetingInfo || ! isset($meetingInfo['id'])) {
                return response()->json(['error' => 'Meeting info not found'], 404);
            }

            $signature = $this->zoomLiveService->generateSignature(
                (string) $meetingInfo['id'],
                $isHost
            );

            return response()->json([
                'signature' => $signature,
                'meetingNumber' => (string) $meetingInfo['id'], // Ensure string format
                'password' => $meetingInfo['password'] ?? '',
                'role' => $isHost,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
