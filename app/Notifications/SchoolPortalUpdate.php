<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SchoolPortalUpdate extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $tab)
    {
        $this->afterCommit();
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $fees = $this->tab === 'fees';

        return (new MailMessage)
            ->subject($fees ? 'Your fee payment has been confirmed' : 'Your academic report has been published')
            ->line($fees ? 'Sign in to review your updated statement.' : 'Sign in to check your report and clearance status.')
            ->action($fees ? 'View fee statement' : 'View reports', route('student.index', ['tab' => $this->tab]));
    }
}
