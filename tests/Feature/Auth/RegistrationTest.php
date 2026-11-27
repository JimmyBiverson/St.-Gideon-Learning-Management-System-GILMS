<?php

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    Storage::fake('public')->put('installed', '1');

    Setting::create(['type' => 'auth', 'sub_type' => 'google', 'title' => 'Google Auth', 'fields' => [
        'active' => false, 'client_id' => '', 'client_secret' => '', 'redirect' => '',
    ]]);
    Setting::create(['type' => 'auth', 'sub_type' => 'recaptcha', 'title' => 'Recaptcha', 'fields' => [
        'active' => false, 'site_key' => '', 'secret_key' => '',
    ]]);
    Setting::create(['type' => 'smtp', 'sub_type' => null, 'title' => 'SMTP', 'fields' => [
        'mail_mailer' => 'log', 'mail_host' => '', 'mail_port' => '', 'mail_encryption' => '',
        'mail_username' => '', 'mail_password' => '', 'mail_from_address' => 'noreply@example.com', 'mail_from_name' => 'Test',
    ]]);
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register.index'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'recaptcha_status' => false,
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('student.index', ['tab' => 'courses']));
});
