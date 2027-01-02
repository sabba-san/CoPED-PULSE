import { useState, useRef, useEffect } from 'react';

export default function EnrollSuccessFullScreen({ referenceNumber, onClose, onContinue }) {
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

    return (
        <>
            {isOpen && typeof document !== 'undefined' && createPortal(
                <div
                    ref={containerRef}
                    role="dialog"
                    aria-label="Enrollment success"
                    className="motion-overlay"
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
                            backgroundColor: '#FAFAFF',
                            borderRadius: '24px',
                            padding: '40px 24px',
                            maxWidth: '420px',
                            width: '100%',
                            textAlign: 'center',
                            position: 'relative',
                        }}
                    >
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                backgroundColor: '#F3F4F6',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'background-color 0.2s',
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#E5E7EB'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#F3F4F6'}
                        >
                            <span class="material-symbols-outlined text-[20px]">close</span>
                        </button>

                        {/* Hero confirmation */}
                        <div style={{ marginBottom: '24px' }}>
                            <div
                                style={{
                                    width: '48px',
                                    height: '48px',
                                    margin: '0 auto 16px',
                                    backgroundColor: '#ECFDF5',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#059669',
                                }}
                            >
                                <span class="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: `'FILL' 1` }}>check_circle</span>
                            </div>
                            <h1 style={{
                                fontFamily: '"Plus Jakarta Sans", sans-serif',
                                fontWeight: 700,
                                fontSize: '22px',
                                lineHeight: '28px',
                                color: '#111827',
                                marginBottom: '8px',
                            }}>
                                Pendaftaran Berjaya!
                            </h1>
                            <p style={{
                                fontFamily: '"DM Sans", sans-serif',
                                fontSize: '14px',
                                lineHeight: '20px',
                                color: '#6B7280',
                            }}>
                                Anda kini berdaftar dalam kursus ini dan boleh mula belajar bila-bila masa.
                            </p>
                        </div>

                        {/* Receipt Summary */}
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '32px',
                            border: '2px solid #E5E7EB',
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '16px',
                                fontSize: '11px',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                color: '#6B7280',
                            }}>
                                <span>Sains Data</span>
                                <span style={{ color: '#10B981' }}>Aktif</span>
                            </div>

                            <h2 style={{
                                fontFamily: '"Plus Jakarta Sans", sans-serif',
                                fontWeight: 600,
                                fontSize: '17px',
                                lineHeight: '22px',
                                color: '#111827',
                                marginBottom: '12px',
                            }}>
                                Analitik Data &amp; Power BI
                            </h2>

                            {/* Compact receipt rows */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px', marginBottom: '16px' }}>
                                <div>
                                    <span style={{ color: '#6B7280' }}>No. Rujukan</span>
                                    <span style={{ color: '#111827', fontFamily: '"JetBrains Mono", monospace', fontWeight: 500 }}>#CP-2026-8412</span>
                                </div>
                                <div>
                                    <span style={{ color: '#6B7280' }}>Bayaran Selesai</span>
                                    <span style={{ color: '#111827', fontFamily: '"JetBrains Mono", monospace', fontWeight: 500 }}>RM 120.00</span>
                                </div>
                            </div>

                            <div style={{
                                gridColumn: 'span 2',
                                marginBottom: '20px',
                                paddingTop: '12px',
                                borderTop: '2px solid #E5E7EB',
                            }}>
                                <span style={{ color: '#6B7280' }}>Sijil Digital</span>
                                <span style={{ color: '#059669', fontWeight: 500 }}>UUM CoPED Disertakan</span>
                            </div>
                        </div>

                        {/* Bottom actions */}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                type="button"
                                onClick={onClose}
                                style={{
                                    width: '100%',
                                    maxWidth: '200px',
                                    height: '44px',
                                    borderRadius: '12px',
                                    backgroundColor: '#F3F4F6',
                                    border: 'none',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#4B5563',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s',
                                }}
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                onClick={onContinue}
                                style={{
                                    width: '100%',
                                    maxWidth: '200px',
                                    height: '44px',
                                    borderRadius: '12px',
                                    backgroundColor: '#10B981',
                                    border: 'none',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    color: 'white',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s',
                                }}
                            >
                                Mula Belajar Sekarang
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}