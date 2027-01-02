import { Head, Link } from '@inertiajs/react';
import logo from '@/images/logo.png';
import FlatButton from '@/Components/flat/FlatButton';
import FlatCard, { FlatIconBadge } from '@/Components/flat/FlatCard';
import FlatSection from '@/Components/flat/FlatSection';
import {
    ArrowRightIcon,
    BookOpenIcon,
    ChartColumnIcon,
    CircleCheckIcon,
    ClipboardCheckIcon,
    GraduationCapIcon,
    MessageCircleIcon,
    ShieldCheckIcon,
} from '@/Components/flat/icons';

export default function Welcome({ trialCourses = [] }) {
    return (
        <>
            <Head title="Welcome" />

            <div className="min-h-[100dvh] bg-white font-sans text-[#111827] antialiased">
                {/* Navigation: solid white, single line, max 80px */}
                <header className="sticky top-0 z-40 border-b-2 border-[#E5E7EB] bg-white">
                    <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
                        <Link href={route('home')} className="flex shrink-0 items-center gap-2" aria-label="CoPED PULSE Home">
                            <img src={logo} alt="CoPED PULSE Logo" className="h-7 sm:h-8 w-auto" />
                            <span className="font-display text-base sm:text-2xl font-extrabold tracking-tight text-[#111827]">
                                CoPED PULSE
                            </span>
                        </Link>
                        <div className="flex items-center gap-1.5 sm:gap-3">
                            <Link
                                href={route('login')}
                                className="rounded-md bg-[#3B82F6] px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white transition duration-200 hover:scale-[1.02] active:scale-[0.98] hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                            >
                                Log In
                            </Link>
                        </div>
                    </nav>
                </header>

                {/* Hero: solid blue color block, geometric art only */}
                <section className="relative overflow-hidden bg-[#3B82F6] text-white">
                    {/* Strategic decoration: large flat geometric shapes */}
                    <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" aria-hidden="true" />
                    <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/10" aria-hidden="true" />
                    <div className="pointer-events-none absolute right-1/3 top-16 hidden h-24 w-24 rotate-12 rounded-lg bg-[#F59E0B] lg:block" aria-hidden="true" />

                    <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-24">
                        <div className="overflow-hidden break-words">
                            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight sm:leading-none tracking-tight break-words">
                                Learn Mathematics, project management and AI at your own pace.
                            </h1>
                            <p className="mt-4 sm:mt-5 max-w-[65ch] text-sm sm:text-base leading-relaxed text-blue-50 break-words">
                                CoPED PULSE is the online learning site of CoPED, School of Computing, UUM. Take school Mathematics (KSSR and KSSM), prepare for the CAPM® exam, or build your first app with AI.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <FlatButton href={route('login')} variant="onBlue">
                                    Log In
                                    <ArrowRightIcon className="h-4 w-4" />
                                </FlatButton>
                            </div>
                        </div>

                        {/* Geometric composition: overlapping circles, squares, module blocks */}
                        <div className="relative" aria-hidden="true">
                            <div className="relative mx-auto w-full max-w-md">
                                <div className="absolute -left-6 -top-6 h-28 w-28 rounded-full bg-white/15" />
                                <div className="absolute -right-4 top-8 h-16 w-16 rotate-12 rounded-lg bg-[#F59E0B]" />
                                <div className="absolute -bottom-8 right-10 h-20 w-20 rounded-full bg-[#10B981]" />

                                <div className="relative rounded-lg bg-white p-6 text-[#111827]">
                                    <div className="motion-rise flex items-center gap-3" style={{ '--motion-delay': '150ms' }}>
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#3B82F6] font-display text-lg font-extrabold text-white">
                                            1
                                        </div>
                                        <div className="flex-1">
                                            <div className="h-3 w-3/4 rounded-md bg-[#111827]" />
                                            <div className="mt-2 h-2 w-1/2 rounded-md bg-gray-300" />
                                        </div>
                                    </div>
                                    <div className="motion-rise mt-4 flex items-center gap-3 rounded-lg bg-[#F3F4F6] p-4" style={{ '--motion-delay': '350ms' }}>
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#10B981] font-display text-lg font-extrabold text-white">
                                            2
                                        </div>
                                        <div className="flex-1">
                                            <div className="h-3 w-2/3 rounded-md bg-[#111827]" />
                                            <div className="mt-2 h-2 w-1/3 rounded-md bg-gray-300" />
                                        </div>
                                    </div>
                                    <div className="motion-rise mt-4 rounded-lg bg-[#111827] p-4" style={{ '--motion-delay': '550ms' }}>
                                        <div className="h-3 w-1/2 rounded-md bg-white" />
                                        <div className="mt-3 h-2.5 rounded-md bg-white/25">
                                            <div className="motion-grow h-2.5 w-4/5 rounded-md bg-[#3B82F6]" style={{ '--motion-delay': '800ms' }} />
                                        </div>
                                    </div>
                                </div>

                                <div className="motion-pop absolute -top-8 right-2 flex h-20 w-20 items-center justify-center rounded-full bg-[#F59E0B] text-white" style={{ '--motion-delay': '1500ms' }}>
                                    <CircleCheckIcon className="h-9 w-9" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Free trials: only courses where the instructor opened some modules */}
                {trialCourses.length > 0 && (
                    <FlatSection bg="muted">
                        <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                            Try a course without logging in
                        </h2>
                        <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-gray-600">
                            Open the free modules now. Log in later to enroll and save your progress.
                        </p>
                        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {trialCourses.map((course) => (
                                <li key={course.id} className="motion-reveal flex flex-col rounded-lg bg-white p-6">
                                    <h3 className="font-display text-xl font-bold break-words">{course.title}</h3>
                                    <p className="mb-6 mt-2 text-sm text-gray-600">
                                        {course.freeModules} free {course.freeModules === 1 ? 'module' : 'modules'}
                                    </p>
                                    <FlatButton
                                        href={route('learner.course.trial', course.id)}
                                        className="mt-auto self-start"
                                        aria-label={`Try free modules: ${course.title}`}
                                    >
                                        Try free modules
                                        <ArrowRightIcon className="h-4 w-4" />
                                    </FlatButton>
                                </li>
                            ))}
                        </ul>
                    </FlatSection>
                )}

                {/* Learners: white section, 3 tinted color-block cards */}
                <FlatSection bg="white">
                    <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                        How it works for learners
                    </h2>
                    <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-gray-600">
                        Choose a course, learn one module at a time, then earn your certificate.
                    </p>

                    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                        <FlatCard tone="primary" className="motion-reveal">
                            <FlatIconBadge>
                                <BookOpenIcon className="h-6 w-6" />
                            </FlatIconBadge>
                            <h3 className="mt-5 font-display text-xl font-bold">Choose a course</h3>
                            <p className="mt-2 text-sm leading-relaxed text-blue-50">
                                Browse the catalog and enroll. Some courses are free and some are paid, and some let you try free modules first.
                            </p>
                        </FlatCard>
                        <FlatCard tone="blue" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                                <ArrowRightIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-5 font-display text-xl font-bold">Learn module by module</h3>
                            <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                Watch videos, read notes, do the activities and check yourself with mini quizzes. Your progress is saved as you go.
                            </p>
                        </FlatCard>
                        <FlatCard tone="green" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981] text-white">
                                <ClipboardCheckIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-5 font-display text-xl font-bold">Pass and get your certificate</h3>
                            <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                Finish every module, then answer all the final assessment questions correctly. You can try again if you miss one.
                            </p>
                        </FlatCard>
                    </div>
                </FlatSection>

                {/* Instructors: dark ink color block */}
                <FlatSection bg="ink">
                    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
                        <div>
                            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                                How it works for instructors
                            </h2>
                            <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-gray-300">
                                Build your course, guide your learners and see how they are doing.
                            </p>
                            <div className="mt-6">
                                <FlatButton href={route('login')} variant="accent">
                                    Log in to teach
                                    <ArrowRightIcon className="h-4 w-4" />
                                </FlatButton>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="motion-reveal flex gap-4 rounded-lg bg-white p-6 text-[#111827]">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] font-display font-extrabold text-white">
                                    1
                                </div>
                                <div>
                                    <h3 className="font-display font-bold">Create your course</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                        Set the price and how many modules visitors can try for free. Learners see the course only after you publish it.
                                    </p>
                                </div>
                            </div>
                            <div className="motion-reveal flex gap-4 rounded-lg bg-white p-6 text-[#111827]">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#10B981] font-display font-extrabold text-white">
                                    2
                                </div>
                                <div>
                                    <h3 className="font-display font-bold">Add lessons and quizzes</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                        Add videos, notes, files, quizzes and assignments. You can also ask questions inside a video.
                                    </p>
                                </div>
                            </div>
                            <div className="motion-reveal flex gap-4 rounded-lg bg-white p-6 text-[#111827]">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F59E0B] font-display font-extrabold text-[#111827]">
                                    3
                                </div>
                                <div>
                                    <h3 className="font-display font-bold">Follow your learners</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                        See their progress and grades, mark assignments, set important dates and chat with them.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </FlatSection>

                {/* Capabilities: muted section, 2-col card grid with visual diversity */}
                <FlatSection bg="muted">
                    <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                        More than videos and notes
                    </h2>
                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        <FlatCard tone="white" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                                <ShieldCheckIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 font-display text-lg font-bold">Certificate you can download</h3>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                Pass the final assessment and save your certificate as a PDF.
                            </p>
                        </FlatCard>
                        <FlatCard tone="blue" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#3B82F6]">
                                <MessageCircleIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 font-display text-lg font-bold">Chat and discussions</h3>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                Ask your instructor directly, or join the class chat and discussions.
                            </p>
                        </FlatCard>
                        <FlatCard tone="green" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#10B981]">
                                <ClipboardCheckIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 font-display text-lg font-bold">Activities for the module</h3>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                Practise with number tools for Mathematics and hands-on labs for CAPM® and AI.
                            </p>
                        </FlatCard>
                        <FlatCard tone="amber" className="motion-reveal">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#D97706]">
                                <ChartColumnIcon className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 font-display text-lg font-bold">Progress you can see</h3>
                            <p className="mt-1 text-sm leading-relaxed text-gray-700">
                                Learners see how far they are in each course. Instructors see it for the whole class.
                            </p>
                        </FlatCard>
                    </div>
                </FlatSection>

                {/* Amber CTA band */}
                <section className="bg-[#F59E0B] text-[#111827]">
                    <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white">
                                <GraduationCapIcon className="h-8 w-8" />
                            </div>
                            <h2 className="max-w-md font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                                Ready to start? Log in or create a free account.
                            </h2>
                        </div>
                        <FlatButton href={route('login')} variant="dark">
                            Log In
                            <ArrowRightIcon className="h-4 w-4" />
                        </FlatButton>
                    </div>
                </section>

                {/* Footer: dark ink */}
                <footer className="bg-[#111827] text-white overflow-hidden">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8 overflow-hidden">
                        <div className="min-w-0 break-words">
                            <span className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
                                <img src={logo} alt="CoPED PULSE Logo" className="h-7 w-auto" />
                                CoPED PULSE
                            </span>
                            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-gray-300 break-words">
                                Online courses by CoPED, School of Computing, Universiti Utara Malaysia.
                            </p>
                        </div>
                        <div className="rounded-lg bg-[#F3F4F6] p-5 text-[#111827] min-w-0 break-words overflow-hidden">
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                For Local Dev Demo
                            </p>
                            <p className="mt-2 text-sm break-all">
                                Instructor: <span className="font-mono font-bold">instruct@gmail.com</span>
                            </p>
                            <p className="mt-1 text-sm break-all">
                                Learner: <span className="font-mono font-bold">learn@gmail.com</span>
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                                Password: <span className="font-mono font-bold">password</span>
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
