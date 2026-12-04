<?php

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Support\Facades\Event;

uses(RefreshDatabase::class);

it('uses the saved notification sender outside SMTP routes', function () {
    Setting::create([
        'type' => 'smtp', 'title' => 'SMTP',
        'fields' => [
            'mail_mailer' => 'array', 'mail_from_address' => 'notifications@example.test',
            'mail_from_name' => 'St. Gideon Junior School',
        ],
    ]);

    $mailer = app('mail.manager')->mailer();
    $mailer->raw('A school notification.', fn ($message) => $message->to('parent@example.test'));

    $message = $mailer->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
    expect($message->getFrom()[0]->getAddress())->toBe('notifications@example.test')
        ->and($message->getFrom()[0]->getName())->toBe('St. Gideon Junior School');
});

it('uses the test recipient and restores the active mail configuration', function () {
    Event::fake([MessageSent::class]);
    $previous = config('mail');

    testSmtpConnection([
        'mail_mailer' => 'array', 'mail_from_address' => 'preview@example.test',
        'mail_host' => 'smtp.example.test', 'mail_port' => 587, 'mail_encryption' => 'tls',
    ], 'parent@example.test');

    Event::assertDispatched(MessageSent::class, fn ($event) => $event->message->getTo()[0]->getAddress() === 'parent@example.test');
    expect(config('mail'))->toBe($previous);
});
