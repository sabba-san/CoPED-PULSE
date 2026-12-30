import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import logo from '@/images/logo.png';
import { useT } from '@/i18n/Preferences';
import {
    ArrowRightIcon,
    BookOpenIcon,
    ChartColumnIcon,
    CircleCheckIcon,
    ClipboardCheckIcon,
    GraduationCapIcon,
    LinkIcon,
    ShieldCheckIcon,
} from '@/Components/flat/icons';

const SLIDE_INTERVAL_MS = 7000;
const PAUSE_TIMEOUT_MS = SLIDE_INTERVAL_MS;

const SHOWCASE_THEMES = {
    blue: {
        background: 'bg-[#3B82F6]',
        foreground: 'text-white',
        description: 'text-blue-50',
        decoration: 'bg-white/10',
        activeDot: 'bg-white',
        inactiveDot: 'bg-white/45',
        hover: 'hover:bg-white/10',
        focus: 'focus-visible:ring-white focus-visible:ring-offset-[#3B82F6]',
    },
    white: {
        background: 'bg-white',
        foreground: 'text-[#111827]',
        description: 'text-gray-600',
        decoration: 'bg-[#3B82F6]/10',
        activeDot: 'bg-[#111827]',
        inactiveDot: 'bg-[#111827]/25',
        hover: 'hover:bg-black/5',
        focus: 'focus-visible:ring-[#111827] focus-visible:ring-offset-white',
    },
    ink: {
        background: 'bg-[#111827]',
        foreground: 'text-white',
        description: 'text-gray-300',
        decoration: 'bg-white/10',
        activeDot: 'bg-white',
        inactiveDot: 'bg-white/45',
        hover: 'hover:bg-white/10',
        focus: 'focus-visible:ring-white focus-visible:ring-offset-[#111827]',
    },
    muted: {
        background: 'bg-[#F3F4F6]',
        foreground: 'text-[#111827]',
        description: 'text-gray-600',
        decoration: 'bg-[#3B82F6]/10',
        activeDot: 'bg-[#111827]',
        inactiveDot: 'bg-[#111827]/25',
        hover: 'hover:bg-black/5',
        focus: 'focus-visible:ring-[#111827] focus-visible:ring-offset-[#F3F4F6]',
    },
    amber: {
        background: 'bg-[#F59E0B]',
        foreground: 'text-[#111827]',
        description: 'text-[#374151]',
        decoration: 'bg-white/20',
        activeDot: 'bg-[#111827]',
        inactiveDot: 'bg-[#111827]/25',
        hover: 'hover:bg-black/5',
        focus: 'focus-visible:ring-[#111827] focus-visible:ring-offset-[#F59E0B]',
    },
};

const SHOWCASE_SLIDES = [
    {
        title: 'as.s1',
        description: 'as.s2',
        kind: 'hero',
        theme: 'blue',
    },
    {
        title: 'as.s3',
        description: 'as.s4',
        theme: 'white',
        items: [
            {
                title: 'as.s5',
                description: 'as.s6',
                Icon: BookOpenIcon,
                iconStyle: 'bg-[#3B82F6] text-white',
                cardStyle: 'bg-[#3B82F6] text-white',
                bodyStyle: 'text-blue-50',
            },
            {
                title: 'as.s7',
                description: 'as.s8',
                Icon: ArrowRightIcon,
                iconStyle: 'bg-[#3B82F6] text-white',
                cardStyle: 'bg-[#EFF6FF] text-[#111827]',
            },
            {
                title: 'as.s9',
                description: 'as.s10',
                Icon: ClipboardCheckIcon,
                iconStyle: 'bg-[#10B981] text-white',
                cardStyle: 'bg-[#F0FDF4] text-[#111827]',
            },
        ],
    },
    {
        title: 'as.s11',
        description: 'as.s12',
        kind: 'instructors',
        theme: 'ink',
        items: [
            {
                title: 'as.s13',
                description: 'as.s14',
                Icon: BookOpenIcon,
                iconStyle: 'bg-[#3B82F6] text-white',
                cardStyle: 'bg-white text-[#111827]',
            },
            {
                title: 'as.s15',
                description: 'as.s16',
                Icon: ClipboardCheckIcon,
                iconStyle: 'bg-[#10B981] text-white',
                cardStyle: 'bg-white text-[#111827]',
            },
            {
                title: 'as.s17',
                description: 'as.s18',
                Icon: ChartColumnIcon,
                iconStyle: 'bg-[#F59E0B] text-[#111827]',
                cardStyle: 'bg-white text-[#111827]',
            },
        ],
    },
    {
        title: 'as.s19',
        theme: 'muted',
        items: [
            {
                title: 'as.s20',
                description: 'as.s21',
                Icon: ShieldCheckIcon,
                iconStyle: 'bg-[#3B82F6] text-white',
                cardStyle: 'bg-white text-[#111827]',
            },
            {
                title: 'as.s22',
                description: 'as.s23',
                Icon: LinkIcon,
                iconStyle: 'bg-[#EFF6FF] text-[#3B82F6]',
                cardStyle: 'bg-[#EFF6FF] text-[#111827]',
            },
            {
                title: 'as.s24',
                description: 'as.s25',
                Icon: ClipboardCheckIcon,
                iconStyle: 'bg-[#ECFDF5] text-[#10B981]',
                cardStyle: 'bg-[#F0FDF4] text-[#111827]',
            },
            {
                title: 'as.s26',
                description: 'as.s27',
                Icon: ChartColumnIcon,
                iconStyle: 'bg-[#FFFBEB] text-[#D97706]',
                cardStyle: 'bg-[#FFFBEB] text-[#111827]',
            },
        ],
    },
    {
        title: 'as.s28',
        description: 'as.s29',
        kind: 'cta',
        theme: 'amber',
    },
    {
        title: 'as.s30',
        description: 'as.s31',
        kind: 'welcome',
        theme: 'blue',
        items: [
            {
                title: 'as.s32',
                description: 'as.s33',
                Icon: BookOpenIcon,
                iconStyle: 'bg-[#3B82F6] text-white',
                cardStyle: 'bg-white text-[#111827]',
            },
            {
                title: 'as.s34',
                description: 'as.s35',
                Icon: GraduationCapIcon,
                iconStyle: 'bg-[#10B981] text-white',
                cardStyle: 'bg-white text-[#111827]',
            },
        ],
    },
];

export default function AuthShowcase() {
    const t = useT();
    const [activeSlide, setActiveSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isFocusWithin, setIsFocusWithin] = useState(false);

    useEffect(() => {
        if (isPaused || isFocusWithin || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
            return undefined;
        }

        const interval = window.setInterval(() => {
            setActiveSlide((current) => (current + 1) % SHOWCASE_SLIDES.length);
        }, SLIDE_INTERVAL_MS);

        return () => window.clearInterval(interval);
    }, [isPaused, isFocusWithin]);

    useEffect(() => {
        if (!isPaused) return undefined;

        const timeout = window.setTimeout(() => setIsPaused(false), PAUSE_TIMEOUT_MS);
        return () => window.clearTimeout(timeout);
    }, [isPaused]);

    const activeTheme = SHOWCASE_THEMES[SHOWCASE_SLIDES[activeSlide].theme];

    const navigateSlide = (direction) => {
        setActiveSlide((current) => (current + direction + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length);
    };

    const togglePlayback = () => {
        setIsPaused(!(isPaused || isFocusWithin));
        setIsFocusWithin(false);
    };

    const handleShowcaseClick = (event) => {
        if (event.target.closest?.('a, button, input, select, textarea')) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const clickPosition = (event.clientX - bounds.left) / bounds.width;

        if (clickPosition < 1 / 3) {
            navigateSlide(-1);
        } else if (clickPosition > 2 / 3) {
            navigateSlide(1);
        } else {
            togglePlayback();
        }
    };

    const handleShowcaseKeyDown = (event) => {
        if (event.target.closest?.('a, button, input, select, textarea')) return;

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            navigateSlide(-1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            navigateSlide(1);
        } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            togglePlayback();
        }
    };

    return (
        <div
            className={`hidden lg:flex relative min-h-[100dvh] overflow-hidden flex-col transition-colors duration-700 ${activeTheme.background} ${activeTheme.foreground} cursor-pointer`}
            role="region"
            aria-label={t('as.region')}
            aria-roledescription="carousel"
            tabIndex={0}
            onClick={handleShowcaseClick}
            onMouseDown={(event) => {
                if (!event.target.closest?.('a, button, input, select, textarea')) event.preventDefault();
            }}
            onKeyDown={handleShowcaseKeyDown}
            onFocusCapture={() => setIsFocusWithin(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setIsFocusWithin(false);
            }}
        >
            <div
                className={`pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full transition-colors duration-700 ${activeTheme.decoration}`}
                aria-hidden="true"
            />

            <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col gap-7 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
                <Link href={route('home')} className="flex items-center gap-2" aria-label={t('auth.home')}>
                    <img src={logo} alt={t('auth.logoAlt')} className="h-9 w-auto rounded-md bg-white p-0.5" />
                    <span className="font-display text-2xl font-extrabold tracking-tight">CoPED PULSE</span>
                </Link>

                <div className="w-full">
                    <div className="w-full overflow-hidden">
                        <div
                            className="flex items-start transition-transform duration-700 ease-in-out motion-reduce:transition-none"
                            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                        >
                            {SHOWCASE_SLIDES.map((slide, index) => (
                                <section
                                    key={slide.title}
                                    className="w-full shrink-0"
                                    aria-label={t('as.slideOf', { n: index + 1, total: SHOWCASE_SLIDES.length, title: t(slide.title) })}
                                    aria-hidden={activeSlide !== index}
                                >
                                    <h1
                                        className={`font-display font-extrabold tracking-tight ${
                                            slide.kind === 'hero'
                                                ? 'text-4xl leading-tight md:text-5xl md:leading-none'
                                                : 'text-3xl leading-tight md:text-4xl'
                                        }`}
                                    >
                                        {t(slide.title)}
                                    </h1>
                                    {slide.description && (
                                        <p className={`mt-4 max-w-[65ch] text-sm leading-relaxed sm:text-base ${activeTheme.description}`}>
                                            {t(slide.description)}
                                        </p>
                                    )}

                                    {slide.kind === 'hero' && (
                                        <div className="mt-7 rounded-lg bg-white p-4 text-[#111827]">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="font-display text-sm font-bold">{t('as.journey')}</span>
                                                <CircleCheckIcon className="h-6 w-6 text-[#10B981]" />
                                            </div>
                                            <div className="mt-4 flex items-center gap-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#3B82F6] font-display font-extrabold text-white">1</span>
                                                <div className="h-2.5 flex-1 rounded-full bg-[#111827]" />
                                            </div>
                                            <div className="mt-3 flex items-center gap-3 rounded-md bg-[#F3F4F6] p-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#10B981] font-display font-extrabold text-white">2</span>
                                                <div className="h-2.5 flex-1 rounded-full bg-[#111827]" />
                                            </div>
                                            <div className="mt-3 rounded-md bg-[#111827] p-3">
                                                <div className="h-2.5 w-1/2 rounded-full bg-white" />
                                                <div className="mt-3 h-2.5 rounded-full bg-white/25">
                                                    <div className="h-2.5 w-4/5 rounded-full bg-[#3B82F6]" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {slide.items && (
                                        <div
                                            className={`mt-6 grid gap-3 ${
                                                slide.items.length === 4 ? 'grid-cols-2' : 'grid-cols-1'
                                            }`}
                                        >
                                            {slide.items.map(({ title, description, Icon, iconStyle, cardStyle, bodyStyle }) => (
                                                <div key={title} className={`flex items-start gap-3 rounded-lg p-3.5 ${cardStyle || 'bg-white text-[#111827]'}`}>
                                                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconStyle}`}>
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <h2 className="font-display text-sm font-bold">{t(title)}</h2>
                                                        <p className={`mt-1 text-xs leading-relaxed ${bodyStyle || 'text-gray-600'}`}>{t(description)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {slide.kind === 'welcome' && (
                                        <div className="mt-6 rounded-lg bg-white p-4 text-[#111827]">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{t('as.demoAccounts')}</p>
                                            <p className="mt-2 text-sm">{t('as.coordinator')} <span className="font-mono font-bold">coordinator@coped.org</span></p>
                                            <p className="mt-1 text-sm">{t('as.instructor')} <span className="font-mono font-bold">instruct@gmail.com</span></p>
                                            <p className="mt-1 text-sm">{t('as.learner')} <span className="font-mono font-bold">learn@gmail.com</span></p>
                                            <p className="mt-1 text-sm text-gray-600">{t('auth.passwordLabel')} <span className="font-mono font-bold">password</span></p>
                                        </div>
                                    )}

                                    {slide.kind === 'instructors' && (
                                        <Link
                                            href={route('register')}
                                            tabIndex={activeSlide === index ? 0 : -1}
                                            className={`mt-5 inline-flex w-fit items-center gap-2 rounded-md bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#111827] transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${activeTheme.focus}`}
                                        >
                                            {t('as.teach')}
                                            <ArrowRightIcon className="h-4 w-4" />
                                        </Link>
                                    )}

                                    {slide.kind === 'cta' && (
                                        <div className="mt-6 flex flex-col gap-4">
                                            <Link
                                                href={route('register')}
                                                tabIndex={activeSlide === index ? 0 : -1}
                                                className="inline-flex w-fit items-center gap-2 rounded-md bg-[#111827] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#F59E0B]"
                                            >
                                                {t('as.startFree')}
                                                <ArrowRightIcon className="h-4 w-4" />
                                            </Link>
                                        </div>
                                    )}
                                </section>
                            ))}
                        </div>
                    </div>
                </div>

                <div className={`flex items-center justify-between gap-4 border-t pt-4 ${activeTheme.foreground} border-current/20`}>
                    <div className="flex items-center gap-2" role="group" aria-label={t('as.chooseSlide')}>
                        {SHOWCASE_SLIDES.map((slide, index) => (
                            <button
                                key={slide.title}
                                type="button"
                                onClick={() => setActiveSlide(index)}
                                aria-label={t('as.showSlide', { n: index + 1, title: t(slide.title) })}
                                aria-current={activeSlide === index ? 'true' : undefined}
                                className={`h-2.5 rounded-full transition-all ${
                                    activeSlide === index
                                        ? `w-6 ${activeTheme.activeDot}`
                                        : `w-2.5 ${activeTheme.inactiveDot}`
                                }`}
                            />
                        ))}
                    </div>
                    <Link
                        href={route('home')}
                        className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${activeTheme.foreground} ${activeTheme.hover} ${activeTheme.focus}`}
                    >
                        {t('as.backHome')}
                    </Link>
                </div>
            </div>
        </div>
    );
}
