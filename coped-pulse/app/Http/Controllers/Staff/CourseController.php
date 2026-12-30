<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseMessage;
use App\Models\CourseRating;
use App\Models\ModuleCompletion;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isCoordinator = $user->isCoordinator();

        $query = Course::with('instructor:id,name,email,role')
            ->withCount(['modules', 'enrollments'])
            ->withAvg('enrollments as avg_progress', 'progress');

        if ($isCoordinator) {
            if ($request->filled('instructor_id')) {
                $query->where('instructor_id', $request->instructor_id);
            }
        } else {
            $query->where('instructor_id', $user->id);
        }

        $courses = $query->latest()->paginate(10)->withQueryString();

        $instructors = User::where('role', 'staff')->orderBy('name')->get(['id', 'name', 'email']);

        return Inertia::render('design_v1/Staff/Courses/Index', [
            'courses' => $courses,
            'instructors' => $instructors,
            'isCoordinator' => $isCoordinator,
            'selectedInstructorId' => $request->query('instructor_id'),
        ]);
    }

    public function create(Request $request): Response
    {
        $instructors = User::where('role', 'staff')->orderBy('name')->get(['id', 'name', 'email']);

        return Inertia::render('design_v1/Staff/Courses/Create', [
            'instructors' => $instructors,
            'isCoordinator' => $request->user()->isCoordinator(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'in:draft,published,archived'],
            'course_mode' => ['nullable', 'string', 'in:certification,school'],
            'academic_year' => ['nullable', 'string', 'max:100'],
            'category_logo' => ['nullable', 'string', 'max:50'],
            'billing_type' => ['nullable', 'string', 'in:free,one_time,subscription'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'cert_title' => ['nullable', 'string', 'max:255'],
            'cert_url' => ['nullable', 'url', 'max:500'],
            'bundle_title' => ['nullable', 'string', 'max:255'],
            'bundle_url' => ['nullable', 'url', 'max:500'],
            'instructor_id' => ['nullable', 'exists:users,id'],
        ]);

        $themeColors = collect(['blue', 'emerald', 'amber', 'navy', 'rose', 'charcoal']);
        $validated['course_mode'] = ! empty($validated['course_mode']) ? $validated['course_mode'] : 'certification';
        $validated['academic_year'] = ! empty($validated['academic_year']) ? $validated['academic_year'] : '2026 / 2027';
        $validated['category_logo'] = ! empty($validated['category_logo']) ? $validated['category_logo'] : $themeColors->random();
        $validated['billing_type'] = ! empty($validated['billing_type']) ? $validated['billing_type'] : 'free';
        $validated['price'] = isset($validated['price']) && $validated['price'] !== '' ? $validated['price'] : 0.00;

        if (! Schema::hasColumn('courses', 'course_mode')) {
            unset($validated['course_mode']);
        }

        $course = new Course($validated);

        if ($request->user()->isCoordinator() && $request->filled('instructor_id')) {
            $assignedInstructor = User::where('role', 'staff')->findOrFail($request->instructor_id);
            $course->instructor()->associate($assignedInstructor);
            $course->organization_id = $assignedInstructor->organization_id ?? $request->user()->organization_id;
        } else {
            $course->instructor()->associate($request->user());
            if (Schema::hasColumn('courses', 'organization_id') && Schema::hasTable('organizations')) {
                $course->organization()->associate($request->user()->organization);
            }
        }
        $course->save();

        if ($request->boolean('redirect_to_hub')) {
            return redirect()->route('staff.courses.edit', $course->id)
                ->with('success', 'Subject created! Choose an action below to build your curriculum.');
        }

        return redirect()->route('staff.courses.index')
            ->with('success', 'Course created successfully.');
    }

    public function show(Course $course): Response
    {
        $this->authorize('view', $course);

        $course->load([
            'instructor:id,name,email,role',
            'modules' => function ($q) {
                $q->orderBy('order');
            },
            'modules.lessons.materials',
            'assessments',
            'enrollments.user:id,name,email,role',
        ]);

        $enrolledCount = $course->enrollments()->count();
        $rawModuleCompletions = Schema::hasTable('module_completions')
            ? ModuleCompletion::where('course_id', $course->id)->get()
            : collect();

        $userCompletions = $rawModuleCompletions->groupBy('user_id');

        $moduleCounts = $rawModuleCompletions->groupBy('module_id')->map->count();
        foreach ($course->modules as $m) {
            $m->completions_count = $moduleCounts[$m->id] ?? 0;
        }

        $instructors = User::where('role', 'staff')->orderBy('name')->get(['id', 'name', 'email']);

        $chatMessages = Schema::hasTable('course_messages')
            ? CourseMessage::where('course_id', $course->id)
                ->with(['sender:id,name,email,role,phone', 'recipient:id,name,email,role,phone'])
                ->orderBy('created_at', 'asc')
                ->limit(200)
                ->get()
            : collect();

        return Inertia::render('design_v1/Staff/Courses/Show', [
            'course' => $course,
            'enrolledCount' => $enrolledCount,
            'moduleCompletions' => $userCompletions,
            'instructors' => $instructors,
            'isCoordinator' => auth()->user()->isCoordinator(),
            'chatMessages' => $chatMessages,
        ]);
    }

    public function edit(Course $course): Response
    {
        $this->authorize('update', $course);

        $course->load([
            'instructor:id,name,email,role,phone',
            'modules' => function ($q) {
                $q->orderBy('order');
            },
            'modules.lessons.materials',
            'assessments',
            'enrollments.user:id,name,email,role,phone',
        ]);

        $enrolledCount = $course->enrollments()->count();
        $rawModuleCompletions = Schema::hasTable('module_completions')
            ? ModuleCompletion::where('course_id', $course->id)->get()
            : collect();

        $userCompletions = $rawModuleCompletions->groupBy('user_id');

        $moduleCounts = $rawModuleCompletions->groupBy('module_id')->map->count();
        foreach ($course->modules as $m) {
            $m->completions_count = $moduleCounts[$m->id] ?? 0;
        }

        $instructors = User::where('role', 'staff')->orderBy('name')->get(['id', 'name', 'email']);

        $chatMessages = Schema::hasTable('course_messages')
            ? CourseMessage::where('course_id', $course->id)
                ->with(['sender:id,name,email,role,phone', 'recipient:id,name,email,role,phone'])
                ->orderBy('created_at', 'asc')
                ->limit(200)
                ->get()
            : collect();

        $reviews = CourseRating::where('course_id', $course->id)
            ->with('user:id,name')
            ->latest()
            ->get(['id', 'user_id', 'course_id', 'rating', 'review', 'created_at']);

        return Inertia::render('design_v1/Staff/Courses/Edit', [
            'course' => $course,
            'enrolledCount' => $enrolledCount,
            'moduleCompletions' => $userCompletions,
            'instructors' => $instructors,
            'isCoordinator' => auth()->user()->isCoordinator(),
            'chatMessages' => $chatMessages,
            'reviews' => $reviews,
            'courseDates' => $course->dates()->get(['id', 'title', 'description', 'due_on']),
        ]);
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'in:draft,published,archived'],
            'course_mode' => ['nullable', 'string', 'in:certification,school'],
            'academic_year' => ['nullable', 'string', 'max:100'],
            'badge' => ['nullable', 'string', 'in:none,mod_ceria,new,popular,featured,beginner,advanced'],
            'category_logo' => ['nullable', 'string', 'max:50'],
            'billing_type' => ['nullable', 'string', 'in:free,one_time,subscription'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'free_modules' => ['nullable', 'integer', 'min:0', 'max:100'],
            'cert_title' => ['nullable', 'string', 'max:255'],
            'cert_url' => ['nullable', 'url', 'max:500'],
            'bundle_title' => ['nullable', 'string', 'max:255'],
            'bundle_url' => ['nullable', 'url', 'max:500'],
            'instructor_id' => ['nullable', 'exists:users,id'],
        ]);

        if (array_key_exists('course_mode', $validated)) {
            $validated['course_mode'] = ! empty($validated['course_mode']) ? $validated['course_mode'] : ($course->course_mode ?: 'certification');
        }
        if (array_key_exists('academic_year', $validated)) {
            $validated['academic_year'] = ! empty($validated['academic_year']) ? $validated['academic_year'] : '2026 / 2027';
        }
        if (array_key_exists('category_logo', $validated)) {
            $validated['category_logo'] = ! empty($validated['category_logo']) ? $validated['category_logo'] : 'charcoal';
        }
        if (array_key_exists('billing_type', $validated)) {
            $validated['billing_type'] = ! empty($validated['billing_type']) ? $validated['billing_type'] : 'free';
        }
        if (array_key_exists('price', $validated)) {
            $validated['price'] = isset($validated['price']) && $validated['price'] !== '' ? $validated['price'] : 0.00;
        }
        if (array_key_exists('free_modules', $validated)) {
            $validated['free_modules'] = ($validated['billing_type'] ?? $course->billing_type) === 'free'
                ? 0
                : (int) ($validated['free_modules'] ?? 0);
        }

        if ($request->user()->isCoordinator() && $request->has('instructor_id')) {
            if ($request->filled('instructor_id')) {
                $assignedInstructor = User::where('role', 'staff')->findOrFail($request->instructor_id);
                $course->instructor_id = $assignedInstructor->id;
                $course->organization_id = $assignedInstructor->organization_id ?? $course->organization_id;
            }
        }
        unset($validated['instructor_id']);

        if (! Schema::hasColumn('courses', 'course_mode')) {
            unset($validated['course_mode']);
        }

        $course->update($validated);

        return redirect()->route('staff.courses.index')
            ->with('success', 'Course updated successfully.');
    }

    public function uploadBundle(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'bundle_file' => ['required', 'file', 'mimes:pdf', 'extensions:pdf', 'max:15360'],
        ]);

        $file = $validated['bundle_file'];
        $path = $file->store('course-materials', 'public');
        $title = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);

        $course->update([
            'bundle_title' => Str::limit($title ?: 'Buku Teks PDF', 255, ''),
            'bundle_url' => '/storage/'.$path,
        ]);

        return back()->with('success', 'Buku teks PDF uploaded successfully.');
    }

    public function removeBundle(Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $course->update(['bundle_title' => null, 'bundle_url' => null]);

        return back()->with('success', 'Buku teks PDF removed.');
    }

    public function uploadCover(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'cover_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $path = $validated['cover_image']->store('course-covers', 'public');

        $course->update(['cover_image_url' => '/storage/'.$path, 'cover_zoom' => 1, 'cover_x' => 50, 'cover_y' => 50]);

        return back()->with('success', 'Header picture updated.');
    }

    public function updateCover(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'pattern' => ['nullable', 'integer', 'between:1,16'],
            'category_logo' => ['nullable', 'string', 'max:50'],
            'cover_zoom' => ['nullable', 'numeric', 'between:1,3'],
            'cover_x' => ['nullable', 'integer', 'between:0,100'],
            'cover_y' => ['nullable', 'integer', 'between:0,100'],
        ]);

        $changes = Arr::only($validated, ['cover_zoom', 'cover_x', 'cover_y', 'category_logo']);

        if (! empty($validated['pattern'])) {
            $changes = [
                'cover_image_url' => '/images/course-headers/pattern-'.$validated['pattern'].'.svg',
                'cover_zoom' => 1,
                'cover_x' => 50,
                'cover_y' => 50,
            ];
        }

        $course->update($changes);

        return back()->with('success', 'Header picture updated.');
    }

    public function removeCover(Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $course->update(['cover_image_url' => null, 'cover_zoom' => 1, 'cover_x' => 50, 'cover_y' => 50]);

        return back()->with('success', 'Header picture removed.');
    }

    public function assignInstructor(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'instructor_id' => ['required', 'exists:users,id'],
        ]);

        $assignedInstructor = User::where('role', 'staff')->findOrFail($validated['instructor_id']);
        $course->instructor_id = $assignedInstructor->id;
        $course->organization_id = $assignedInstructor->organization_id ?? $course->organization_id;
        $course->save();

        return back()->with('success', 'Instructor assigned to subject successfully.');
    }

    public function deploy(Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $course->update(['status' => 'published']);

        return back()->with('success', 'Course deployed and live in the CoPED Catalog!');
    }

    public function destroy(Course $course): RedirectResponse
    {
        $this->authorize('delete', $course);

        $course->delete();

        return redirect()->route('staff.courses.index')
            ->with('success', 'Course deleted successfully.');
    }
}
