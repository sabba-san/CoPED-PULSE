import { useState, useRef, useEffect } from 'react';

export default function PurchaseScreenFullScreen({ course, onClose, onPayNow }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const [paymentMethod, setPaymentMethod] = useState('fpx');
    const [showPaymentSelector, setShowPaymentSelector] = useState(false);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('pointerdown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const methods = [
        { id: 'fpx', label: 'FPX Perbankan Dalam Talian', icon: 'account_balance', banks: ['Maybank2u', 'CIMB Clicks', 'Bank Islam', 'RHB Now'] },
        { id: 'card', label: 'Kad Kredit / Debit', icon: 'credit_card' },
        { id: 'ewallet', label: 'DuitNow QR / E-Dompet', icon: 'qr_code_2' },
    ];

    const toggleMethod = (methodId) => {
        setPaymentMethod(methodId);
    };

    const selectBank = (bankName) => {
        // Just update the display, keep method as FPX
    };

    return (
        <>
            {isOpen && typeof document !== 'undefined' && createPortal(
                <div
                    ref={containerRef}
                    role="dialog"
                    aria-label="Pembayaran Kursus"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 100,
                    }}
                >
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '24px',
                            maxWidth: '560px',
                            width: '95%',
                            maxHeight: '90vh',
                            overflow: 'hidden',
                            boxShadow: '0 30px 60px -18px rgba(0,0,0,0.3)',
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                            color: 'white',
                            padding: '30px 32px',
                            borderRadius: '24px 24px 0 0',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <span class="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: `'FILL' 1` }}>payment</span>
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, fontSize: '22px' }}>Pembayaran Kursus</h2>
                                    <p style={{ fontSize: '14px', opacity: 0.9 }}>Analitik Data &amp; Power BI</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                style={{
                                    position: 'absolute', top: '24px', right: '24px', width: '36px', height: '36px',
                                    borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'background-color 0.2s',
                                }}
                                onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                                onMouseOut={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            >
                                <span class="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>

                        {/* Order Summary */}
                        <div style={{ padding: '0 32px 32px' }}>
                            <div style={{
                                backgroundColor: '#F8FAFF',
                                borderRadius: '16px',
                                padding: '24px',
                                marginBottom: '24px',
                                border: '2px solid #E5E7EB',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280' }}>
                                        Sains Data
                                    </span>
                                    <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#10B981' }}>Aktif</span>
                                </div>

                                <h2 style={{
                                    fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, fontSize: '18px', lineHeight: '22px', color: '#111827', marginBottom: '8px',
                                }}>
                                    Analitik Data &amp; Power BI
                                </h2>
                                <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: '13px', lineHeight: '20px', color: '#6B7280', margin: '0' }}>
                                    Prof. Madya Dr. Azman · 3 Modul · 8 Jam
                                </p>
                            </div>

                            {/* Price Breakdown */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px', marginBottom: '24px' }}>
                                <div>
                                    <span style={{ color: '#6B7280', fontSize: '12px' }}>Yuran Kursus</span>
                                    <span style={{ color: '#111827', fontFamily: '"JetBrains Mono", monospace', fontWeight: 500, fontSize: '14px' }}>RM 120.00</span>
                                </div>
                                <div>
                                    <span style={{ color: '#6B7280', fontSize: '12px' }}>Sijil Digital</span>
                                    <span style={{ color: '#059669', fontWeight: 500, fontSize: '14px' }}>Disertakan</span>
                                </div>
                            </div>

                            {/* Promo/Voucher */}
                            <div style={{ marginBottom: '24px' }}>
                                <div style={{
                                    backgroundColor: 'white', borderRadius: '12px', padding: '12px 16px', border: '1px solid #E5E7EB',
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                }}>
                                    <span class="material-symbols-outlined text-[18px] text-secondary">confirmation_number</span>
                                    <input type="text" placeholder="Kod promo atau baucar UUM" style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px' }} />
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div style={{ marginBottom: '24px' }}>
                                <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 500, fontSize: '14px', color: '#111827', marginBottom: '16px' }}>Pilih Kaedah Pembayaran</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    {methods.map((m) => (
                                        <div
                                            key={m.id}
                                            style={{
                                                borderRadius: '12px', padding: '20px', textAlign: 'center',
                                                border: `2px ${paymentMethod === m.id ? 'solid' : 'dashed'} ${paymentMethod === m.id ? '#10B981' : '#CBD5E1'}`,
                                                backgroundColor: paymentMethod === m.id ? '#F0FDF4' : 'white',
                                                cursor: 'pointer', transition: 'all 0.2s',
                                            }}
                                            onClick={() => toggleMethod(m.id)}
                                        >
                                            <div style={{ width: '48px', height: '48px', margin: '0 auto 12px', backgroundColor: paymentMethod === m.id ? '#ECFDF5' : '#F9FAFB', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <span class="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: `'FILL' 1` }}>{m.icon}</span>
                                            </div>
                                            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 500, fontSize: '14px', color: paymentMethod === m.id ? '#059669' : '#6B7280' }}>{m.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Card fields (conditionally shown) */}
                            {paymentMethod === 'card' && (
                                <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '8px' }}>No. Kad</p>
                                    <input type="text" placeholder="4532 •••• •••• 8821" style={{ width: '100%', height: '48px', borderRadius: '12px', border: '1px solid #E5E7EB', padding: '0 16px', fontSize: '14px' }} />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                                        <input type="text" placeholder="BB / TT" style={{ width: '100%', height: '44px', borderRadius: '11px', border: '1px solid #E5E7EB', padding: '0 12px', fontSize: '13px' }} />
                                        <input type="text" placeholder="CVV" style={{ width: '100%', height: '44px', borderRadius: '11px', border: '1px solid #E5E7EB', padding: '0 12px', fontSize: '13px' }} />
                                    </div>
                                </div>
                            )}

                                                            {/* DuitNow QR */}
                            {paymentMethod === 'ewallet' && (
                                <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '8px' }}>Scan QR Code</p>
                                    <div style={{ width: '100%', height: '120px', borderRadius: '12px', backgroundColor: '#F9FAFB', border: '2px dashed #CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '12px' }}>
                                        <span style={{ color: '#9CA3AF', fontSize: '24px' }}>QR Code Placeholder</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sticky Bottom CTA */}
                    <div style={{
                        backgroundColor: '#FAFAFF',
                        borderTop: '2px solid #E5E7EB',
                        padding: '20px 32px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '12px',
                    }}>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            style={{
                                width: '140px', height: '44px', borderRadius: '12px', backgroundColor: '#F3F4F6', border: 'none',
                                fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '13px', fontWeight: 500, color: '#4B5563',
                                cursor: 'pointer', transition: 'background-color 0.2s',
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#E5E7EB'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#F3F4F6'}
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                onPayNow(paymentMethod);
                            }}
                            style={{
                                width: '180px', height: '44px', borderRadius: '12px', backgroundColor: '#10B981', border: 'none',
                                fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '13px', fontWeight: 600, color: 'white',
                                cursor: 'pointer', transition: 'background-color 0.2s',
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#34D399'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#10B981'}
                        >
                            Bayar Sekarang · RM 120.00
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}