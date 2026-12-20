import { useState, useRef, useEffect } from 'react';

const PAYMENT_METHODS = [
    { id: 'fpx', label: 'FPX Perbankan Dalam Talian', icon: 'account_balance', banks: ['Maybank2u', 'CIMB Clicks', 'Bank Islam', 'RHB Now'] },
    { id: 'card', label: 'Kad Kredit / Debit', icon: 'credit_card' },
    { id: 'ewallet', label: 'DuitNow QR / E-Dompet', icon: 'qr_code_2', methods: ['Touch 'n Go eWallet', 'MAE'] },
];

export default function PaymentMethodSelector({ onMethodSelect, selectedMethod, setSelectedMethod }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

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

    const toggleMethod = (methodId) => {
        setIsOpen(false);
        const methodInfo = PAYMENT_METHODS.find(m => m.id === methodId);
        onMethodSelect(methodInfo);
    };

    return (
        <>
            <div
                ref={containerRef}
                onClick={(e) => e.stopPropagation()}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    zIndex: 100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '24px',
                        maxWidth: '500px',
                        width: '90%',
                        maxHeight: '80vh',
                        overflowY: 'auto',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                    }}
                >
                    {/* Header */}
                    <div style={{
                        padding: '20px 24px',
                        borderBottom: '2px solid #E5E7EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}>
                        <h2 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, fontSize: '18px', color: '#111827' }}>
                            Kaedah Pembayaran
                        </h2>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            style={{
                                width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#F3F4F6', border: 'none',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'background-color 0.2s',
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#E5E7EB'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#F3F4F6'}
                        >
                            <span class="material-symbols-outlined text-[18px]">close</span>
                        </button>
                    </div>

                    {/* Payment Methods Grid */}
                    <div style={{ padding: '24px' }}>
                        {PAYMENT_METHODS.map((method) => {
                            const isSelected = selectedMethod?.id === method.id;
                            return (
                                <div
                                    key={method.id}
                                    style={{
                                        borderRadius: '16px',
                                        padding: '20px',
                                        marginBottom: '16px',
                                        border: isSelected ? '2px solid #10B981' : '2px solid transparent',
                                        backgroundColor: isSelected ? '#F0FDF4' : 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                    }}
                                    onClick={() => toggleMethod(method.id)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: isSelected ? '#ECFDF5' : '#F9FAFB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span class="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: `'FILL' 1` }}>{method.icon}</span>
                                        </div>
                                        <div>
                                            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 500, fontSize: '15px', color: '#111827' }}>{method.label}</p>
                                            {method.banks && (
                                                <p style={{ fontSize: '12px', color: '#6B7280' }}>{method.banks.join(', ')}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card-specific fields */}
                                    {method.id === 'card' && (
                                        <div style={{
                                            marginTop: '12px',
                                            paddingTop: '12px',
                                            borderTop: '1px solid #E5E7EB',
                                        }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                                <input
                                                    type="text"
                                                    placeholder="4532 •••• •••• 8821"
                                                    style={{
                                                        width: '100%', height: '44px', borderRadius: '11px', border: '1px solid #E5E7EB',
                                                        padding: '0 12px', fontFamily: '"JetBrains Mono", monospace', fontSize: '13px',
                                                    }}
                                                />
                                                <div>
                                                    <input type="text" placeholder="BB / TT" style={{ width: '100%', height: '44px', borderRadius: '11px', border: '1px solid #E5E7EB', padding: '0 12px', fontSize: '13px' }} />
                                                    <input type="text" placeholder="CVV" style={{ width: '100%', height: '44px', borderRadius: '11px', border: '1px solid #E5E7EB', padding: '0 12px', fontSize: '13px' }} />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
}