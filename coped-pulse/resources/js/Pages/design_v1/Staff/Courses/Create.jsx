import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import { useT } from '@/i18n/Preferences';
import CourseLogoBadge, {
    LOGO_CONFIG,
    COURSE_THEME_COLORS,
    getRandomThemeKey,
    RANDOM_THEME_KEYS,
} from '@/Components/flat/CourseLogoBadge';

const INPUT_CLASS =
    'block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] placeholder:text-gray-400 focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors';

const STEPS = [
    { id: 1, label: 'cc.step1', short: 'General' },
    { id: 2, label: 'cc.step2', short: 'Enrollment' },
    { id: 3, label: 'cc.step3', short: 'Certificate' },
];

const FIELD_STEP = {
    title: 1,
    description: 1,
    status: 1,
    course_mode: 1,
    academic_year: 1,
    category_logo: 1,
    instructor_id: 1,
    billing_type: 2,
    price: 2,
    cert_title: 3,
    cert_url: 3,
};

const COURSE_MODES = [
    {
        id: 'certification',
        label: 'cc.modeCertLabel',
        description:
        'cc.modeCertDesc',
    },
    {
        id: 'school',
        label: 'cc.modeSchoolLabel',
        description:
        'cc.modeSchoolDesc',
    },
];

const BILLING_TIERS = [
    {
        id: 'free',
        label: 'cc.tierFree',
        sub: 'cc.tierFreeSub',
    },
    {
        id: 'one_time',
        label: 'cc.tierPaid',
        sub: 'cc.tierPaidSub',
    },
];

function billingSummary(data, t) {
    if (data.billing_type === 'one_time' || data.billing_type === 'subscription') {
        return `RM ${Number(data.price || 0).toFixed(2)} · ${t('cc.paidCourse')}`;
    }
    return t('cc.freeAccess');
}

export default function Create({ instructors = [], isCoordinator = false }) {
    const t = useT();
    const [currentStep, setCurrentStep] = useState(1);
    const [stepError, setStepError] = useState('');
    // Auto-random theme color default so lazy instructors have a nice color pre-picked
    const [initialTheme] = useState(() => getRandomThemeKey());

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        status: 'draft',
        course_mode: 'certification',
        academic_year: '2026 / 2027',
        category_logo: initialTheme,
        billing_type: 'free',
        price: '0.00',
        cert_title: '',
        cert_url: '',
        instructor_id: '',
        redirect_to_hub: true,
    });

    const progressPct = Math.round((currentStep / STEPS.length) * 100);
    const progressWidth = currentStep === 1 ? 'w-1/3' : currentStep === 2 ? 'w-2/3' : 'w-full';

    // If the server rejects a field, jump to the earliest wizard step that owns it.
    useEffect(() => {
        const failingSteps = Object.keys(errors)
            .map((key) => FIELD_STEP[key])
            .filter(Boolean);
        if (failingSteps.length > 0) {
            setCurrentStep(Math.min(...failingSteps));
        }
    }, [errors]);

    const titleIsValid = () => data.title.trim() !== '';

    const goToStep = (target) => {
        if (target > 1 && !titleIsValid()) {
            setStepError(t('cc.titleBefore'));
            setCurrentStep(1);
            return;
        }
        setStepError('');
        setCurrentStep(target);
    };

    const submit = (e) => {
        e.preventDefault();
        // Enter key on steps 1 and 2 must advance the wizard, never submit early.
        if (currentStep < STEPS.length) {
            goToStep(currentStep + 1);
            return;
        }
        if (!titleIsValid()) {
            goToStep(1);
            return;
        }
        post(route('staff.courses.store'));
    };

    const pickRandomColor = () => {
        const others = RANDOM_THEME_KEYS.filter((k) => k !== data.category_logo);
        const next = others[Math.floor(Math.random() * others.length)] || RANDOM_THEME_KEYS[0];
        setData('category_logo', next);
    };

    const saveImmediately = () => {
        if (!titleIsValid()) {
            setStepError(t('cc.titleBeforeSave'));
            setCurrentStep(1);
            return;
        }
        post(route('staff.courses.store'));
    };

    const currentTheme = LOGO_CONFIG[data.category_logo] || LOGO_CONFIG.charcoal || LOGO_CONFIG.general;

    return (
        <StaffLayout>
            <Head title={t('cc.headTitle')} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Breadcrumb & Header */}
                <div className="pb-4 border-b border-[#D1D5DB]">
                    <div className="text-xs text-gray-500 mb-2 flex items-center gap-1.5">
                        <Link href={route('dashboard')} className="hover:text-[#111827] hover:underline">
                            {t('nav.dashboard')}
                        </Link>
                        <span>/</span>
                        <Link href={route('staff.courses.index')} className="hover:text-[#111827] hover:underline">
                            {t('cc.myCourses')}
                        </Link>
                        <span>/</span>
                        <span className="text-[#111827] font-medium">{t('cc.addNewLower')}</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight font-display">
                        {t('cc.addNew')}
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        {t('cc.subtitle')}
                    </p>
                </div>

                {/* Moodle Section Navigation Bar */}
                <nav
                    aria-label={t('cc.setupSections')}
                    className="bg-white rounded border border-[#D1D5DB] px-4 pt-2 flex overflow-x-auto gap-2"
                >
                    {STEPS.map((step) => {
                        const active = currentStep === step.id;
                        const done = currentStep > step.id;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => goToStep(step.id)}
                                aria-current={active ? 'step' : undefined}
                                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 shrink-0 ${
                                    active
                                        ? 'border-[#111827] text-[#111827]'
                                        : done
                                        ? 'border-transparent text-[#065F46]'
                                        : 'border-transparent text-gray-500 hover:text-[#111827]'
                                }`}
                            >
                                <span
                                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                        active
                                            ? 'bg-[#111827] text-white'
                                            : done
                                            ? 'bg-[#10B981] text-white'
                                            : 'bg-[#F3F4F6] text-gray-600'
                                    }`}
                                >
                                    {done ? '✓' : step.id}
                                </span>
                                <span>{t(step.label)}</span>
                            </button>
                        );
                    })}
                </nav>

                {stepError && (
                    <div className="bg-[#FEF3C7] border-2 border-[#F59E0B] text-[#111827] rounded-md px-5 py-3 text-sm font-bold">
                        {stepError}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-8">
                    {/* PAGE 1: Course Identity */}
                    {currentStep === 1 && (
                        <div className="space-y-8">
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('cc.identityTitle')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('cc.identityHint')}
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold bg-[#111827] text-white px-2.5 py-1 rounded">
                                        {t('cc.identity')}
                                    </span>
                                </div>

                                {/* Course Experience Template / Mode Selector */}
                                <div>
                                    <label className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('cc.modeLabel')} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {COURSE_MODES.map((mOpt) => {
                                            const selected = data.course_mode === mOpt.id;
                                            return (
                                                <button
                                                    key={mOpt.id}
                                                    type="button"
                                                    onClick={() => setData('course_mode', mOpt.id)}
                                                    className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                                                        selected
                                                            ? 'border-2 border-[#2563EB] bg-[#EFF6FF]'
                                                            : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs sm:text-sm font-extrabold text-[#111827]">
                                                            {t(mOpt.label)}
                                                        </span>
                                                        <span
                                                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] font-black shrink-0 ${
                                                                selected
                                                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                                                    : 'bg-white border-gray-300'
                                                            }`}
                                                        >
                                                            {selected ? '✓' : ''}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-600 leading-relaxed">
                                                        {t(mOpt.description)}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.course_mode && (
                                        <p className="mt-2 text-red-600 text-sm font-medium">{errors.course_mode}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="title" className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('cc.courseTitle')} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id="title"
                                        name="title"
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => {
                                            setData('title', e.target.value);
                                            if (stepError) setStepError('');
                                        }}
                                        placeholder={t('cc.titlePlaceholder')}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.title && (
                                        <p className="mt-2 text-red-600 text-sm font-medium">{errors.title}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="academic_year" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('cc.academicYear')}
                                        </label>
                                        <input
                                            id="academic_year"
                                            name="academic_year"
                                            type="text"
                                            value={data.academic_year}
                                            onChange={(e) => setData('academic_year', e.target.value)}
                                            placeholder={t('cc.yearPlaceholder')}
                                            className={INPUT_CLASS}
                                        />
                                        {errors.academic_year && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.academic_year}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="status" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('cc.initialStatus')}
                                        </label>
                                        <select
                                            id="status"
                                            name="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className={INPUT_CLASS}
                                        >
                                            <option value="draft">{t('cc.statusDraft')}</option>
                                            <option value="published">{t('cc.statusPublished')}</option>
                                            <option value="archived">{t('cc.statusArchived')}</option>
                                        </select>
                                        {errors.status && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.status}</p>
                                        )}
                                    </div>
                                </div>

                                {isCoordinator && (
                                    <div className="bg-[#FEF3C7] border-2 border-[#F59E0B] rounded-md p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="instructor_id" className="block text-sm font-extrabold text-[#111827]">
                                                {t('cc.assignedInstructor')}
                                            </label>
                                            <span className="text-[10px] uppercase font-black px-2 py-0.5 bg-amber-600 text-white rounded">
                                                {t('cc.coordControl')}
                                            </span>
                                        </div>
                                        <select
                                            id="instructor_id"
                                            name="instructor_id"
                                            value={data.instructor_id}
                                            onChange={(e) => setData('instructor_id', e.target.value)}
                                            className="block w-full px-4 py-2.5 bg-white border-2 border-amber-300 rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#111827] focus:outline-none transition-colors"
                                        >
                                            <option value="">{t('cc.assignSelf')}</option>
                                            {instructors.map((ins) => (
                                                <option key={ins.id} value={ins.id}>
                                                    {ins.name} ({ins.email})
                                                </option>
                                            ))}
                                        </select>
                                        <p className="text-xs text-amber-900 font-medium">
                                            {t('cc.coordHint')}
                                        </p>
                                        {errors.instructor_id && (
                                            <p className="text-red-600 text-xs font-bold">{errors.instructor_id}</p>
                                        )}
                                    </div>
                                )}

                                {/* Simple Color Swatch Picker + Randomizer */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="block text-sm font-bold text-[#111827]">
                                            {t('cc.themeColor')}
                                        </label>
                                        <button
                                            type="button"
                                            onClick={pickRandomColor}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-[#F3F4F6] hover:bg-gray-200 border border-[#D1D5DB] px-2.5 py-1 rounded transition-colors"
                                        >
                                            <span>{t('cc.cycleColour')}</span>
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-3">
                                        {t('cc.themeHint')}
                                    </p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                                        {COURSE_THEME_COLORS.map((color) => {
                                            const isSelected = data.category_logo === color.key;
                                            return (
                                                <button
                                                    key={color.key}
                                                    type="button"
                                                    onClick={() => setData('category_logo', color.key)}
                                                    className={`flex items-center gap-2.5 p-3 rounded-md border-2 text-left transition-all ${
                                                        isSelected
                                                            ? 'border-[#111827] bg-[#F9FAFB] ring-2 ring-[#111827]'
                                                            : 'border-[#E5E7EB] bg-white hover:border-gray-400'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-5 h-5 rounded-full shrink-0 border border-black/15 flex items-center justify-center text-[10px] font-black ${color.key === 'white' ? 'text-[#111827]' : 'text-white'}`}
                                                        style={{ backgroundColor: color.hex }}
                                                    >
                                                        {isSelected && '✓'}
                                                    </span>
                                                    <span className="text-xs font-bold text-[#111827] truncate">
                                                        {color.name}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('cc.courseDescription')}
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={4}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder={t('cc.descPlaceholder')}
                                        className={`${INPUT_CLASS} resize-none`}
                                    />
                                    {errors.description && (
                                        <p className="mt-2 text-red-600 text-sm font-medium">{errors.description}</p>
                                    )}
                                </div>
                            </div>

                            <div key="actions-step-1" className="bg-white rounded border border-[#D1D5DB] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                                <Link
                                    href={route('staff.courses.index')}
                                    className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded transition-colors"
                                >
                                    {t('common.cancel')}
                                </Link>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={saveImmediately}
                                        className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#10B981] hover:bg-emerald-600 rounded transition-colors disabled:opacity-50"
                                    >
                                        {processing ? t('profile.saving') : t('cc.saveDisplay')}
                                    </button>
                                    <button
                                        key="next-1"
                                        type="button"
                                        onClick={() => goToStep(2)}
                                        className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#111827] rounded hover:bg-gray-800 transition-colors"
                                    >
                                        {t('cc.nextEnrol')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* PAGE 2: Subscription Model */}
                    {currentStep === 2 && (
                        <div className="space-y-8">
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('cc.subModel')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('cc.subModelHint')}
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold bg-[#111827] text-white px-2.5 py-1 rounded shrink-0">
                                        {t('cc.pricing')}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {BILLING_TIERS.map((tier) => (
                                        <div
                                            key={tier.id}
                                            onClick={() => {
                                                setData('billing_type', tier.id);
                                                if (tier.id === 'free') setData('price', '0.00');
                                            }}
                                            className={`p-5 rounded-md border-2 cursor-pointer transition-all ${
                                                data.billing_type === tier.id
                                                    ? 'border-[#111827] bg-[#F9FAFB] ring-2 ring-[#111827]'
                                                    : 'border-[#E5E7EB] bg-white hover:border-gray-400'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 mb-1.5">
                                                <input
                                                    type="radio"
                                                    name="billing_type"
                                                    value={tier.id}
                                                    checked={data.billing_type === tier.id}
                                                    onChange={() => {
                                                        setData('billing_type', tier.id);
                                                        if (tier.id === 'free') setData('price', '0.00');
                                                    }}
                                                    className="text-[#111827] focus:ring-0"
                                                />
                                                <span className="text-sm font-extrabold text-[#111827]">{t(tier.label)}</span>
                                            </div>
                                            <p className="text-xs text-gray-500 ml-6">{t(tier.sub)}</p>
                                        </div>
                                    ))}
                                </div>
                                {errors.billing_type && (
                                    <p className="text-red-600 text-sm font-medium">{errors.billing_type}</p>
                                )}

                                {data.billing_type === 'one_time' && (
                                    <div className="p-4 bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md space-y-3">
                                        <div>
                                            <label htmlFor="price" className="block text-sm font-bold text-[#111827] mb-1">
                                                {t('cc.coursePrice')}
                                            </label>
                                            <div className="relative max-w-xs">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">
                                                    RM
                                                </span>
                                                <input
                                                    id="price"
                                                    name="price"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={data.price}
                                                    onChange={(e) => setData('price', e.target.value)}
                                                    placeholder="199.00"
                                                    className="block w-full pl-12 pr-4 py-2.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm font-extrabold text-[#111827] focus:border-[#10B981] focus:outline-none"
                                                />
                                            </div>
                                            {errors.price && (
                                                <p className="mt-1 text-red-600 text-xs font-semibold">{errors.price}</p>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-600 flex items-center gap-2">
                                            <span className="text-[#10B981] font-bold">{t('cc.catalogDisplay')}</span>
                                            <span>
                                                {t('cc.learnersSee')}{' '}
                                                <span className="font-extrabold text-[#111827]">RM {Number(data.price || 0).toFixed(2)}</span>{' '}
                                                {t('cc.inCatalog')}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Live learner pricing preview card */}
                                <div className="border-2 border-[#111827] rounded-md p-4 flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                                            {t('cc.catalogPreview')}
                                        </p>
                                        <p className="font-display font-extrabold text-sm text-[#111827] truncate">
                                            {data.title.trim() || t('cc.untitled')}
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center px-3 py-1.5 rounded bg-[#111827] text-white text-xs font-extrabold shrink-0">
                                        {billingSummary(data, t)}
                                    </span>
                                </div>
                            </div>

                            <div key="actions-step-2" className="bg-white rounded-md border-2 border-[#E5E7EB] p-5 flex items-center justify-between gap-3">
                                <button
                                    key="back-2"
                                    type="button"
                                    onClick={() => goToStep(1)}
                                    className="px-6 py-3 text-sm font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors"
                                >
                                    {t('cc.backInfo')}
                                </button>
                                <button
                                    key="next-2"
                                    type="button"
                                    onClick={() => goToStep(3)}
                                    className="px-6 py-3 text-sm font-bold text-white bg-[#111827] rounded-md hover:bg-[#10B981] transition-colors duration-200"
                                >
                                    {t('cc.nextCert')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* PAGE 3: Industry Certification & Finalize */}
                    {currentStep === 3 && (
                        <div className="space-y-8">
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('cc.certLinkTitle')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('cc.certLinkHint')}
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold bg-[#111827] text-white px-2.5 py-1 rounded shrink-0">
                                        {t('cc.credentials')}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="cert_title" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('cc.certName')}
                                        </label>
                                        <input
                                            id="cert_title"
                                            name="cert_title"
                                            type="text"
                                            value={data.cert_title}
                                            onChange={(e) => setData('cert_title', e.target.value)}
                                            placeholder={t('cc.certNamePlaceholder')}
                                            className={INPUT_CLASS}
                                        />
                                        {errors.cert_title && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.cert_title}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="cert_url" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('cc.certUrl')}
                                        </label>
                                        <input
                                            id="cert_url"
                                            name="cert_url"
                                            type="url"
                                            value={data.cert_url}
                                            onChange={(e) => setData('cert_url', e.target.value)}
                                            placeholder="https://www.pmi.org/certifications/certified-associate-capm"
                                            className={INPUT_CLASS}
                                        />
                                        {errors.cert_url && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.cert_url}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Course Setup Summary Box */}
                            <div className="bg-white rounded-md border-2 border-[#111827] p-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-display font-extrabold text-lg text-[#111827]">
                                        {t('cc.setupSummary')}
                                    </h3>
                                    <CourseLogoBadge category={data.category_logo} size="badge" />
                                </div>
                                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.sumTitle')}</dt>
                                        <dd className="font-bold text-[#111827] break-words">{data.title.trim() || t('cc.untitled')}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.sumIntake')}</dt>
                                        <dd className="font-bold text-[#111827]">{data.academic_year || '2026 / 2027'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.sumTheme')}</dt>
                                        <dd className="font-bold text-[#111827] flex items-center gap-1.5">
                                            <span
                                                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                                style={{ backgroundColor: currentTheme.hex || '#111827' }}
                                            />
                                            <span>{currentTheme.name || 'Classic Ink'}</span>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.initialStatus')}</dt>
                                        <dd className="font-bold text-[#111827] uppercase">{t('cc.status_' + data.status)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.subModel')}</dt>
                                        <dd className="font-bold text-[#111827]">{billingSummary(data, t)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.sumCert')}</dt>
                                        <dd className="font-bold text-[#111827] break-words">
                                            {data.cert_title || t('cc.noneLinked')}
                                        </dd>
                                    </div>
                                    {isCoordinator && (
                                        <div>
                                            <dt className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('cc.sumInstructor')}</dt>
                                            <dd className="font-bold text-[#111827]">
                                                {instructors.find((i) => String(i.id) === String(data.instructor_id))?.name || t('cc.selfUnassigned')}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            <div key="actions-step-3" className="bg-white rounded-md border-2 border-[#E5E7EB] p-5 flex items-center justify-between gap-3">
                                <button
                                    key="back-3"
                                    type="button"
                                    onClick={() => goToStep(2)}
                                    className="px-6 py-3 text-sm font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors"
                                >
                                    {t('cc.backSub')}
                                </button>
                                <button
                                    key="submit-3"
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#10B981] rounded hover:bg-emerald-600 transition-colors disabled:opacity-50"
                                >
                                    {processing ? t('profile.saving') : t('cc.saveOpen')}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </StaffLayout>
    );
}
