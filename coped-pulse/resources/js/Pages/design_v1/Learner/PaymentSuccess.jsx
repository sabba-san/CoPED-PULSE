import { Head, Link } from '@inertiajs/react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import { ArrowRightIcon, CircleCheckIcon } from '@/Components/flat/icons';

function formatCurrency(amount) {
    return `RM ${Number(amount).toFixed(2)}`;
}

export default function PaymentSuccess({ payment }) {
    return (
        <LearnerLayout>
            <Head title="Sandbox Payment Complete · CoPED PULSE" />

            <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col justify-center gap-8 py-8">
                <header className="space-y-4 text-center">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]">
                        <CircleCheckIcon className="h-8 w-8" />
                    </span>
                    <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#92400E]">Sandbox receipt</p>
                        <h1 className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                            Demo enrollment complete
                        </h1>
                        <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#475569]">
                            Your course access is ready. This was a simulated payment; no money was charged.
                        </p>
                    </div>
                </header>

                <section className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <span className="inline-flex rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1E40AF]">
                                CoPED PULSE
                            </span>
                            <h2 className="mt-3 break-words font-display text-lg font-extrabold text-[#0F172A]">
                                {payment.course.title}
                            </h2>
                            {payment.course.instructor && (
                                <p className="mt-1 text-sm text-[#475569]">
                                    {payment.course.instructor} · {payment.course.modulesCount} modules
                                </p>
                            )}
                        </div>
                        <span className="shrink-0 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#047857]">
                            Active
                        </span>
                    </div>

                    <dl className="space-y-3 border-t border-[#E2E8F0] pt-4 text-sm">
                        <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#64748B]">Demo reference</dt>
                            <dd className="break-all text-right font-mono font-semibold text-[#0F172A]">
                                {payment.reference}
                            </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#64748B]">Payment method</dt>
                            <dd className="text-right font-semibold text-[#0F172A]">
                                {payment.method} · {payment.provider}
                            </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#64748B]">Simulated total</dt>
                            <dd className="font-display font-extrabold text-[#0F172A]">
                                {formatCurrency(payment.amount)}
                            </dd>
                        </div>
                    </dl>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href={route('learner.course.learn', payment.course.id)}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                    >
                        Start Learning Now
                        <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                    <Link
                        href={route('portal')}
                        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#EFF6FF] px-5 py-3 text-sm font-bold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                    >
                        View My Courses
                    </Link>
                </div>
            </div>
        </LearnerLayout>
    );
}
