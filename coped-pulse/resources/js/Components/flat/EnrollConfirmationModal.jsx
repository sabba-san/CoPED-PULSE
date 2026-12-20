import { useState, useRef, useEffect } from 'react';

export default function EnrollConfirmationModal({ course, onClose, onConfirmPay }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
                onClose();
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                onClose();
            }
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
                    aria-label="Enrollment confirmation"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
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
                            maxWidth: '480px',
                            width: '90%',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            boxShadow: '0 30px 60px -18px rgba(0,0,0,0.25)',
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                            padding: '24px 32px',
                            borderRadius: '24px 24px 0 0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span class="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: `'FILL' 1` }}>content_copied</span>
                                <div>
                                    <h2 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, fontSize: '20px', color: 'white' }}>Sahkan Pendaftaran</h2>
                                    <p style={{ fontSize: '14px', opacity: 0.9 }}>Analitik Data &amp; Power BI</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                style={{
                                    width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'background-color 0.2s',
                                }}
                                onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                                onMouseOut={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                            >
                                <span class="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>

                        {/* Course Summary */}
                        <div style={{ padding: '32px 24px 24px' }}>
                            <div style={{ borderBottom: '2px solid #E5E7EB', paddingBottom: '24px', marginBottom: '24px' }}>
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
                                <p style={{
                                    fontFamily: '"DM Sans", sans-serif', fontSize: '13px', lineHeight: '20px', color: '#6B7280', margin: '0',
                                }}>
                                    Prof. Madya Dr. Azman · 3 Modul · 8 Jam
                                </p>
                            </div>

                            {/* Price */}
                            <div style={{ marginBottom: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#6B7280', marginBottom: '8px' }}>
                                    <span>Yuran Kursus</span>
                                    <span style={{ color: '#111827', fontWeight: 600 }}>RM 120.00</span>
                                </div>
                                <p style={{ fontSize: '11px', color: '#6B7280' }}>Bayaran Sekiranya Terverifikasi</p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ padding: '0 24px 24px' }}>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    style={{
                                        flex: 1, height: '44px', borderRadius: '12px', backgroundColor: '#F3F4F6', border: 'none',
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
                                    onClick={() => selectAction(onConfirmPay)}
                                    style={{
                                        flex: 1, height: '44px', borderRadius: '12px', backgroundColor: '#10B981', border: 'none',
                                        fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '13px', fontWeight: 600, color: 'white',
                                        cursor: 'pointer', transition: 'background-color 0.2s',
                                    }}
                                    onMouseOver={(e) => e.target.style.backgroundColor = '#34D399'}
                                    onMouseOut={(e) => e.target.style.backgroundColor = '#10B981'}
                                >
                                    <span class="material-symbols-outlined text-[16px]">lock</span>
                                    Bayar &amp; Daftar · RM 120
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function selectAction(action) {
    // This will be called from outside
}