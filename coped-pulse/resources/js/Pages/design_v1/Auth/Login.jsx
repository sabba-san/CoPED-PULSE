import { Head, Link, useForm } from '@inertiajs/react';
import logo from '@/images/logo.png';
import FlatInput from '@/Components/flat/FlatInput';
import { CheckIcon } from '@/Components/flat/icons';
import AuthShowcase from './Partials/AuthShowcase';
import { useT } from '@/i18n/Preferences';

const DEMO_ACCOUNTS = [
    {
        label: 'auth.demoLearner',
        email: 'learn@gmail.com',
    },
    {
        label: 'auth.demoCertified',
        email: 'abbasabudzarr@gmail.com',
    },
    {
        label: 'auth.demoInstructor',
        email: 'instruct@gmail.com',
    },
    {
        label: 'auth.demoCoordinator',
        email: 'coordinator@coped.org',
    },
];

export default function Login() {
    const t = useT();
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('login'));
    };

    const fillDemo = (email) => {
        form.setData({
            ...form.data,
            email,
            password: 'password',
        });
    };

    return (
        <>
            <Head title={t('Log In')} />

            <div className="min-h-[100dvh] bg-white font-sans text-[#111827] antialiased">
                {/* Clean Institutional Mobile Top Navbar (< lg) */}
                <div className="lg:hidden bg-white border-b border-[#E5E7EB] px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href={route('home')} className="flex shrink-0 items-center gap-2" aria-label={t('CoPED PULSE home')}>
                        <img src={logo} alt={t('CoPED PULSE logo')} className="h-7 w-auto" />
                        <span className="font-display text-base font-extrabold tracking-tight text-[#111827]">
                            CoPED PULSE
                        </span>
                    </Link>
                    <Link
                        href={route('home')}
                        className="text-xs font-semibold text-[#4B5563] hover:text-[#111827] border border-[#E5E7EB] rounded-md px-3 py-1.5 transition-colors"
                    >
                        {t('← Back to home')}
                    </Link>
                </div>

                <div className="grid min-h-0 lg:min-h-[100dvh] grid-cols-1 lg:grid-cols-2">
                    {/* Left-side interactive showcase carousel */}
                    <AuthShowcase />

                    {/* Form block: crisp white, clean institutional layout */}
                    <div className="flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:py-12 lg:px-12">
                        <div className="w-full max-w-md">
                            {/* Clean Section Heading Above the Form (Zero Emojis) */}
                            <div className="mb-6 sm:mb-8">
                                <span className="text-[11px] font-bold uppercase tracking-widest text-[#2563EB]">
                                    {t('UUM CoPED · Learning Portal')}
                                </span>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] mt-1 font-display">
                                    {t('Log In to your account')}
                                </h1>
                                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">
                                    {t('Enter your credentials to access your courses and learning records.')}
                                </p>
                            </div>

                            {/* Primary Login Form */}
                            <form className="flex flex-col gap-4 sm:gap-5" onSubmit={submit}>
                                <FlatInput
                                    label={t('Email address')}
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    placeholder={t('you@example.com')}
                                    inputClassName="bg-white border border-[#CBD5E1] focus:border-[#2563EB] focus:bg-[#F8FAFC] text-[#111827] rounded-lg px-3.5 py-2.5 text-sm font-medium"
                                    error={form.errors.email}
                                />

                                <FlatInput
                                    label={t('Password')}
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    placeholder={t('Your password')}
                                    inputClassName="bg-white border border-[#CBD5E1] focus:border-[#2563EB] focus:bg-[#F8FAFC] text-[#111827] rounded-lg px-3.5 py-2.5 text-sm font-medium"
                                    error={form.errors.password}
                                />

                                <div className="flex items-center">
                                    <input
                                        id="remember"
                                        name="remember"
                                        type="checkbox"
                                        checked={form.data.remember}
                                        onChange={(e) => form.setData('remember', e.target.checked)}
                                        className="h-4 w-4 cursor-pointer rounded border-gray-300 text-[#2563EB] focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                    />
                                    <label htmlFor="remember" className="ml-2 cursor-pointer select-none text-sm font-medium text-gray-600">
                                        {t('Remember me for 30 days')}
                                    </label>
                                </div>

                                {/* Strictly ONE Submit Button */}
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm py-3 px-4 rounded-lg transition-colors cursor-pointer disabled:opacity-50 min-h-[44px]"
                                >
                                    {form.processing ? t('Logging in...') : t('Log In')}
                                </button>
                            </form>

                            {/* Divider & Registration Link */}
                            <div className="mt-6 border-t border-[#E5E7EB] pt-5 text-center">
                                <p className="text-sm text-gray-600">
                                    {t('New to CoPED PULSE?')}{' '}
                                    <Link
                                        href={route('register')}
                                        className="font-bold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                    >
                                        {t('Register')}
                                    </Link>
                                </p>
                            </div>

                            {/* Move the Demo Quick-Fill Box Below the Form with Neutral Institutional Styling */}
                            <div className="mt-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                                        {t('Demo Quick Access')}
                                    </span>
                                    <span className="text-[11px] font-mono text-[#64748B]">
                                        {t('Password:')} password
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-2.5">
                                    {DEMO_ACCOUNTS.map((acc) => {
                                        const isSelected = form.data.email === acc.email;
                                        return (
                                            <button
                                                key={acc.email}
                                                type="button"
                                                onClick={() => fillDemo(acc.email)}
                                                className={
                                                    isSelected
                                                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border-2 border-[#2563EB] rounded-md px-3 py-2 text-xs font-bold text-left flex items-center justify-between transition-colors'
                                                        : 'bg-white hover:bg-[#F1F5F9] text-[#1E293B] border border-[#CBD5E1] rounded-md px-3 py-2 text-xs font-semibold text-left flex items-center justify-between transition-colors'
                                                }
                                            >
                                                <span className="truncate">{t(acc.label)}</span>
                                                {isSelected && <CheckIcon className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
