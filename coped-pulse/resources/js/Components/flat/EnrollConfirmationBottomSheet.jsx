import { useState, useRef, useEffect } from 'react';

const ENROLL_SHEET_HEIGHT = 460;
const SHEET_HIDE_ANIMATION = 200;

export default function EnrollConfirmationBottomSheet({ course, onClose, onConfirm }) {
    const [isOpen, setIsOpen] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const triggerRef = useRef(null);
    const sheetRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (
                !triggerRef.current?.contains(event.target) &&
                !sheetRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('pointerdown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        window.addEventListener('resize', () => {
            if (sheetRef.current) {
                sheetRef.current.style.bottom = '0';
            }
        });

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const selectAction = (action) => {
        setIsOpen(false);
        action();
    };

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                aria-label={`Sahkan pendaftaran untuk ${course.title}`}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                onClick={(event) => {
                    event.stopPropagation();
                    setIsOpen((open) => !open);
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-md font-medium transition-colors p-2.5"
            >
                <span class="material-symbols-outlined text-[16px]">email</span>
                Sahkan Pendaftaran
            </button>
            {isOpen && sheetRef && typeof document !== 'undefined' && createPortal(
                <div
                    ref={sheetRef}
                    role="dialog"
                    aria-label={`Enrollment confirmation for ${course.title}`}
                    style={{
                        position: 'fixed',
                        bottom: '0',
                        left: '0',
                        right: '0',
                        width: '100%',
                        maxWidth: '440px',
                        backgroundColor: 'white',
                        borderTopLeftRadius: '2xl',
                        borderTopRightRadius: '2xl',
                        padding: '0px 20px 20px',
                        zIndex: 100,
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#F3F4F6',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#6B7280',
                            margin: '20px',
                            cursor: 'pointer',
                            transition: 'background-color 0.2s',
                        }}
                        onClick={onClose}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#E5E7EB'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#F3F4F6'}
                    >
                        <span class="material-symbols-outlined text-[18px]">close</span>
                    </div>

                    <div style={{ padding: '20px 0' }}>
                        {/* Summary Card */}
                        <div style={{
                            backgroundColor: '#F2F3FF',
                            borderRadius: '16px',
                            padding: '20px 24px',
                            marginBottom: '24px',
                            border: '2px solid #E5E7EB',
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '16px',
                            }}>
                                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280' }}>
                                    Sains Data
                                </span>
                                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#10B981' }}>
                                    Aktif
                                </span>
                            </div>

                            <h2 style={{
                                fontFamily: '"Plus Jakarta Sans", sans-serif',
                                fontWeight: 700,
                                fontSize: '18px',
                                lineHeight: '24px',
                                color: '#111827',
                                marginBottom: '12px',
                            }}>
                                Analitik Data &amp; Power BI
                            </h2>

                            <p style={{
                                fontFamily: '"DM Sans", sans-serif',
                                fontSize: '13px',
                                lineHeight: '20px',
                                color: '#6B7280',
                                margin: '0',
                            }}>
                                Prof. Madya Dr. Azman · 3 Modul · 8 Jam
                            </p>
                        </div>

                        {/* Benefit bullets */}
                        <div style={{ marginBottom: '20px' }}>
                            <span style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                color: '#6B7280',
                                marginBottom: '8px',
                            }}>Kelebihan</span>
                            <div style={{
                                fontSize: '13px',
                                lineHeight: '1.6',
                                color: '#374151',
                                display: 'flex',
                                gap: '12px',
                            }}>
                                <span style={{ flex: '1' }}>
                                    <span className="material-symbols-outlined" style={{ fontSize: '12px', marginRight: '4px', verticalAlign: 'middle' }}>check_circle</span>
                                    Akses sepenuhnya
                                </span>
                                <span style={{ flex: '1' }}>
                                    <span className="material-symbols-outlined" style={{ fontSize: '12px', marginRight: '4px', verticalAlign: 'middle' }}>check_circle</span>
                                    Sijil digital
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ borderTop: '1px solid #E5E7EB', padding: '0 20px 20px' }}>
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                            <button
                                type="button"
                                onClick={onClose}
                                style={{
                                    flex: 1,
                                    height: '40px',
                                    borderRadius: '10px',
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
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() => selectAction(onConfirm)}
                                style={{
                                    flex: 1,
                                    height: '40px',
                                    borderRadius: '10px',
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
                                Daftar Percuma
                            </button>
                        </div>

                        {/* Price row for paid courses */}
                        {course.price && (
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '12px',
                                color: '#6B7280',
                                marginTop: '12px',
                            }}>
                                <span>Yuran Kursus</span>
                                <span style={{ color: '#111827', fontWeight: 600 }}>RM {course.price}</span>
                            </div>
                        )}
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}