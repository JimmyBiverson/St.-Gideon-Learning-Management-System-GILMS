<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class InstructorApprovalNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(private array $data) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        if ($notifiable->role !== 'admin') {
            return ['mail', 'database'];
        }

        return ['database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        if ($this->data['reviewer'] ?? false) {
            return (new MailMessage)
                ->subject('Instructor application '.$this->data['status'])
                ->line($this->data['applicant_name'].' — '.ucfirst($this->data['status']))
                ->action('View instructor applications', route('instructors.applications'));
        }
        return (new MailMessage)
            ->subject('Instructor Application Status Update')
            ->view('mail.instructor-approval', [
                'user' => $notifiable,
                'status' => $this->data['status'],
                'feedback' => $this->data['feedback'] ?? '',
            ]);
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $url = $notifiable->role !== 'admin'
            ? ($this->data['status'] === 'approved'
                ? route('dashboard')
                : route('student.index', ['tab' => 'instructor']))
            : route('instructors.applications');

        $feedback = ($this->data['reviewer'] ?? false)
            ? $this->data['applicant_name'].' — '.ucfirst($this->data['status'])
            : (($this->data['feedback'] ?? '') ?: 'Application status: '.ucfirst($this->data['status']));

        return [
            'title' => 'Instructor Application is '.$this->data['status'],
            'body' => $feedback,
            'url' => $url,
        ];
    }
}
