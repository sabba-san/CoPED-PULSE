import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';

const methodMarks = {
    fpx: 'FPX',
    duitnow: 'QR',
    card: 'CARD',
    ewallet: 'WALLET',
};

const inputClassName = 'min-h-12 w-full rounded-md border-2 border-[#E5E7EB] bg-[#F9FAFB] px-4 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:bg-white focus:outline-none';

function formatCurrency(amount) {
    return `RM ${Number(amount).toFixed(2)}`;
}

export default function Payment({ course, paymentMethods }) {
    const form = useForm({
        payment_method: 'fpx',
        payment_provider: 'maybank2u',
    });
    const [cardDetails, setCardDetails] = useState({
        name: '',
        number: '',
        expiry: '',
        cvv: '',
    });
    const price = Number(course.price);
    const selectedMethod = paymentMethods[form.data.payment_method];
    const selectedProviders = Object.entries(selectedMethod.providers);

    function selectMethod(methodId) {
        const firstProvider = Object.keys(paymentMethods[methodId].providers)[0];
        form.setData('payment_method', methodId);
        form.setData('payment_provider', firstProvider);
    }

    function submitPayment(event) {
        event.preventDefault();
        form.post(route('learner.payment.store', course.id));
    }

    function updateCardDetail(field, value) {
        setCardDetails((current) => ({ ...current, [field]: value }));
    }

    function fillTestCard() {
        setCardDetails({
            name: 'Test Learner',
            number: '4242 4242 4242 4242',
            expiry: '12/30',
            cvv: '123',
        });
    }

    return (
        <LearnerLayout>
            <Head title={`Sandbox Payment · ${course.title}`} />

            <div className="mx-auto max-w-4xl space-y-6 pb-36 lg:pb-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={route('learner.catalog')}
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-[#E5E7EB] bg-white px-3 text-sm font-bold text-[#111827] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
                    >
                        <span aria-hidden="true">←</span>
                        Back to Browse Catalog
                    </Link>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#FCD34D] bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#92400E]">
                        <span className="h-2 w-2 rounded-full bg-[#D97706]" />
                        Sandbox
                    </span>
                </header>

                <div className="space-y-2 border-b-2 border-[#E5E7EB] pb-5">
                    <h1 className="font-display text-2xl font-extrabold text-[#111827] sm:text-3xl">
                        Course checkout
                    </h1>
                    <p className="text-sm text-[#4B5563]">
                        Choose a payment method to continue with this sandbox demo.
                    </p>
                </div>

                <form id="sandbox-payment-form" onSubmit={submitPayment} className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="font-display text-base font-extrabold text-[#111827]">Payment method</h2>
                            <span className="text-xs font-semibold text-[#6B7280]">No real charge</span>
                        </div>

                        <div className="space-y-3" role="radiogroup" aria-label="Payment method">
                            {Object.entries(paymentMethods).map(([methodId, method]) => {
                                const isSelected = form.data.payment_method === methodId;

                                return (
                                    <section
                                        key={methodId}
                                        className={`overflow-hidden rounded-lg border-2 bg-white transition-colors ${
                                            isSelected ? 'border-[#111827]' : 'border-[#E5E7EB]'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={isSelected}
                                            onClick={() => selectMethod(methodId)}
                                            className="flex min-h-[76px] w-full items-center gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111827]"
                                        >
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#F3F4F6] text-[10px] font-black tracking-wide text-[#111827]">
                                                {methodMarks[methodId]}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-2 font-bold text-[#111827]">
                                                    {method.label}
                                                    {method.popular && (
                                                        <span className="rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                                                            Popular
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="mt-1 block text-xs text-[#6B7280]">{method.description}</span>
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                                    isSelected ? 'border-2 border-[#111827]' : 'border-2 border-[#D1D5DB]'
                                                }`}
                                            >
                                                {isSelected && <span className="h-3 w-3 rounded-full bg-[#111827]" />}
                                            </span>
                                        </button>

                                        {isSelected && (
                                            <div className="space-y-3 border-t-2 border-[#E5E7EB] px-4 pb-4 pt-3">
                                                {methodId === 'fpx' && (
                                                    <ProviderOptions
                                                        label="Select your bank"
                                                        providers={selectedProviders}
                                                        selectedProvider={form.data.payment_provider}
                                                        onSelect={(provider) => form.setData('payment_provider', provider)}
                                                    />
                                                )}

                                                {methodId === 'duitnow' && (
                                                    <div className="flex items-center gap-4 rounded-md border-2 border-[#E5E7EB] bg-[#F9FAFB] p-4">
                                                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border-2 border-[#E5E7EB] bg-white text-[#111827]">
                                                            <QrMark />
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-bold text-[#111827]">DuitNow QR Sandbox</p>
                                                            <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                                                                Confirm below to simulate QR payment verification. This is not a scannable payment code.
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {methodId === 'card' && (
                                                    <div className="space-y-3">
                                                        <p className="text-xs leading-relaxed text-[#6B7280]">
                                                            Sandbox only. Use the test-card button; never enter real card details. These fields stay in this page and are not sent to CoPED PULSE.
                                                        </p>
                                                        <label className="sr-only" htmlFor="sandbox-card-name">Cardholder name</label>
                                                        <input
                                                            id="sandbox-card-name"
                                                            autoComplete="off"
                                                            className={inputClassName}
                                                            maxLength={100}
                                                            placeholder="Cardholder name"
                                                            required
                                                            value={cardDetails.name}
                                                            onChange={(event) => updateCardDetail('name', event.target.value)}
                                                        />
                                                        <label className="sr-only" htmlFor="sandbox-card-number">Test card number</label>
                                                        <input
                                                            id="sandbox-card-number"
                                                            autoComplete="off"
                                                            className={inputClassName}
                                                            inputMode="numeric"
                                                            maxLength={23}
                                                            pattern="[0-9 ]{12,23}"
                                                            placeholder="Test card number"
                                                            required
                                                            value={cardDetails.number}
                                                            onChange={(event) => updateCardDetail('number', event.target.value)}
                                                        />
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div>
                                                                <label className="sr-only" htmlFor="sandbox-card-expiry">Expiry date</label>
                                                                <input
                                                                    id="sandbox-card-expiry"
                                                                    autoComplete="off"
                                                                    className={inputClassName}
                                                                    maxLength={5}
                                                                    pattern="[0-9]{2}/[0-9]{2}"
                                                                    placeholder="MM / YY"
                                                                    required
                                                                    value={cardDetails.expiry}
                                                                    onChange={(event) => updateCardDetail('expiry', event.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="sr-only" htmlFor="sandbox-card-cvv">Test security code</label>
                                                                <input
                                                                    id="sandbox-card-cvv"
                                                                    autoComplete="off"
                                                                    className={inputClassName}
                                                                    inputMode="numeric"
                                                                    maxLength={4}
                                                                    pattern="[0-9]{3,4}"
                                                                    placeholder="CVV"
                                                                    required
                                                                    value={cardDetails.cvv}
                                                                    onChange={(event) => updateCardDetail('cvv', event.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={fillTestCard}
                                                            className="min-h-11 w-full rounded-md border-2 border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm font-bold text-[#111827] transition-colors hover:bg-[#E5E7EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
                                                        >
                                                            Fill Test Card
                                                        </button>
                                                    </div>
                                                )}

                                                {methodId === 'ewallet' && (
                                                    <ProviderOptions
                                                        label="Select your e-Wallet"
                                                        providers={selectedProviders}
                                                        selectedProvider={form.data.payment_provider}
                                                        onSelect={(provider) => form.setData('payment_provider', provider)}
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </section>
                                );
                            })}
                        </div>

                        {(form.errors.payment_method || form.errors.payment_provider) && (
                            <p role="alert" className="text-sm font-semibold text-red-700">
                                {form.errors.payment_method || form.errors.payment_provider}
                            </p>
                        )}
                    </form>

                <section
                    aria-labelledby="order-summary-title"
                    className="space-y-4 rounded-lg border-2 border-[#E5E7EB] bg-white p-5 sm:p-6"
                >
                    <div className="flex items-start justify-between gap-4 border-b-2 border-[#E5E7EB] pb-4">
                        <div className="min-w-0">
                            <h2 id="order-summary-title" className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                                Order summary
                            </h2>
                            <p className="mt-2 break-words font-display text-base font-extrabold text-[#111827] sm:text-lg">
                                {course.title}
                            </p>
                            {course.instructor && (
                                <p className="mt-1 text-sm text-[#4B5563]">CoPED PULSE · {course.instructor}</p>
                            )}
                        </div>
                        <span className="shrink-0 text-sm font-extrabold text-[#111827] sm:text-base">
                            {formatCurrency(price)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-[#4B5563]">Course fee</span>
                        <span className="font-bold text-[#111827]">{formatCurrency(price)}</span>
                    </div>
                </section>

                <section
                    aria-label="Sandbox total and confirmation"
                    className="fixed inset-x-0 bottom-14 z-30 border-t-2 border-[#111827] bg-white px-4 py-4 lg:static lg:mt-6 lg:rounded-lg lg:border-2 lg:border-[#E5E7EB] lg:px-5"
                >
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <span className="text-sm text-[#4B5563]">Total · Sandbox</span>
                            <span className="font-display text-lg font-extrabold text-[#111827]">
                                {formatCurrency(price)}
                            </span>
                        </div>
                        <p className="mb-3 text-center text-xs text-[#6B7280]">
                            This is a demo. No money is charged and no card details are stored.
                        </p>
                        <button
                            type="submit"
                            form="sandbox-payment-form"
                            disabled={form.processing}
                            className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#111827] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing ? 'Simulating payment…' : `Confirm & Pay · ${formatCurrency(price)}`}
                        </button>
                    </div>
                </section>
            </div>
        </LearnerLayout>
    );
}

function ProviderOptions({ label, providers, selectedProvider, onSelect }) {
    return (
        <fieldset>
            <legend className="mb-2 text-xs font-semibold text-[#4B5563]">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {providers.map(([provider, providerLabel]) => (
                    <button
                        key={provider}
                        type="button"
                        aria-pressed={selectedProvider === provider}
                        onClick={() => onSelect(provider)}
                        className={`min-h-10 rounded-md border-2 px-3 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                            selectedProvider === provider
                                ? 'border-[#111827] bg-[#111827] text-white'
                                : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F3F4F6]'
                        }`}
                    >
                        {providerLabel}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

function QrMark() {
    return (
        <svg
            aria-hidden="true"
            className="h-10 w-10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
        >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
        </svg>
    );
}
