<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('design_v1/Auth/Login', [
            'canResetPassword' => false,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        $request->session()->regenerate();

        $user = Auth::user();

        if ($user->isLearner() && $user->preferred_course_group === null) {
            return redirect()->route('learner.course-group-preference.create');
        }

        if ($user->isStaffOrCoordinator()) {
            // A learner page remembered from before signing in would only show a 403.
            if (str_contains((string) $request->session()->get('url.intended'), '/learner/')) {
                $request->session()->forget('url.intended');
            }

            return redirect()->intended(route('dashboard'));
        }

        return redirect()->intended(route('portal'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
