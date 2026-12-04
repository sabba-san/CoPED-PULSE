<?php

namespace App\Http\Controllers;

use App\Enums\CourseGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        $stats = [];
        if ($user->isLearner()) {
            $stats = [
                'courses_enrolled' => $user->enrollments()->count(),
                'courses_completed' => $user->enrollments()->whereNotNull('completed_at')->count(),
                'certificates_earned' => $user->enrollments()->whereNotNull('completed_at')->count(),
            ];
        } else {
            $courses = $user->courses()->withCount('enrollments')->get();
            $stats = [
                'courses_managed' => $courses->count(),
                'total_students' => (int) $courses->sum('enrollments_count'),
            ];
        }

        return Inertia::render('design_v1/Profile/Edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'profile_photo_url' => $user->profile_photo_url,
                'role' => $user->role,
                'preferred_course_group' => $user->preferred_course_group,
                'created_at' => $user->created_at,
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];

        if ($user->isLearner()) {
            $rules['preferred_course_group'] = [
                'sometimes',
                'required',
                Rule::in(CourseGroup::values()),
            ];
        }

        $validated = $request->validate($rules);

        $profilePhoto = $validated['profile_photo'] ?? null;
        unset($validated['profile_photo']);

        if ($profilePhoto) {
            $newPhotoPath = $profilePhoto->store('profile-photos', 'public');
            if (! $newPhotoPath) {
                return back()->withErrors([
                    'profile_photo' => 'The profile picture could not be saved. Please try again.',
                ]);
            }

            $oldPhotoPath = $user->profile_photo_path;
            $validated['profile_photo_path'] = $newPhotoPath;
            $user->update($validated);

            if ($oldPhotoPath) {
                Storage::disk('public')->delete($oldPhotoPath);
            }
        } else {
            $user->update($validated);
        }

        return back()->with('success', 'Profile information updated successfully.');
    }

    /**
     * Update the user's password.
     */
    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Password updated successfully.');
    }
}
