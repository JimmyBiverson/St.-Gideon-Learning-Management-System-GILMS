<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Auth\Middleware\EnsureEmailIsVerified;

class AuthenticateVerifiedAccount extends Authenticate
{
    public function handle($request, Closure $next, ...$guards)
    {
        return parent::handle($request, static fn ($request) => (new EnsureEmailIsVerified)
            ->handle($request, $next, 'verify-email.index'), ...$guards);
    }
}
