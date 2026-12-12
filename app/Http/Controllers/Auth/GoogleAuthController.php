<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class GoogleAuthController extends Controller
{
    public function __construct(public AuthService $authService) {}

    /**
     * Show the google sighup/login form.
     */
    public function show(Request $request)
    {
        session()->put('from', $request->from);

        return Socialite::driver('google')->redirect();
    }

    /**
     * Back to the specific route after login.
     */
    public function callback(Request $request)
    {
        $from = session()->pull('from');

        try {
            $user = Socialite::driver('google')->user();
            $registered = User::where('google_id', $user->id)->orWhere('email', $user->email)->first();

            if ($registered) {
                // Update existing user's tokens
                $this->authService->updateGoogleTokens($registered, $user);
                Auth::login($registered, true);
            } else {
                $registered = $this->authService->googleAuthRegister($user);
                Auth::login($registered, true);

                try {
                    event(new Registered($registered));
                } catch (TransportExceptionInterface $exception) {
                    report($exception);

                    return redirect()->route('verify-email.index')
                        ->with('error', 'The verification email could not be sent. Please try resending it.');
                }

                $this->authService->trackCompleteRegistration($registered, $request, 'google');
            }

            if (! $registered->hasVerifiedEmail()) {
                return redirectPendingEmailVerification($registered);
            }

            if ($from === 'api') {
                $path = $registered->role === UserType::STUDENT->value ? '/student' : '/dashboard';

                return redirectIntended(config('app.frontend_url').$path);
            }

            return redirectIntended(roleLandingUrl($registered));
        } catch (\Throwable $th) {
            if ($from === 'api') {
                return redirectIntended(config('app.frontend_url').'/login');
            } else {
                return redirect()->route('login.index')->with('error', $th->getMessage());
            }
        }
    }
}
