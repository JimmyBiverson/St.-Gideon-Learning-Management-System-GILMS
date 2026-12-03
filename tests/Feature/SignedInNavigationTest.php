<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;

it('serializes a signed-in profile with its configured photo', function () {
    $user = new User;
    $user->setRawAttributes(['photo' => '/assets/images/students-1.jpg']);

    expect($user->toArray()['photo'])->toBe('/assets/images/students-1.jpg');
});

it('renders a failed page load even when the referring page is login', function () {
    Route::get('/navigation-failure-test', fn () => throw new RuntimeException('Page failed'));

    $this->from('/login')->get('/navigation-failure-test')->assertServerError();
});
