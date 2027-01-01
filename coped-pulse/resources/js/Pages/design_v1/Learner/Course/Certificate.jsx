import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import CourseLogoBadge, { LOGO_CONFIG } from '@/Components/flat/CourseLogoBadge';
import { useT } from '@/i18n/Preferences';

const PRINT_CSS = `
@page { size: A4 landscape; margin: 0; }
@media print {
    html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
}
`;

function formatDate(value, locale) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' });
}

// The PDF's built-in font covers Latin letters and signs such as ® and ·.
function toPdfText(str) {
    return String(str ?? '')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function escapePdfText(str) {
    return toPdfText(str)
        .replace(/[\\()]/g, '\\$&')
        .replace(/[\xA0-\xFF]/g, (char) => `\\${char.charCodeAt(0).toString(8)}`);
}

// Helvetica-Bold letter widths for characters 32 to 126, in 1/1000 of the font size.
const BOLD_WIDTHS = [
    278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
    556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611,
    611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];
const boldTextWidth = (text, size) =>
    [...text].reduce((total, char) => total + (BOLD_WIDTHS[char.charCodeAt(0) - 32] ?? 760), 0) * (size / 1000);

function wrapBoldText(text, size, maxWidth) {
    const lines = [''];
    for (const word of text.split(/\s+/).filter(Boolean)) {
        const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
        if (boldTextWidth(joined, size) <= maxWidth) {
            lines[lines.length - 1] = joined;
            continue;
        }
        if (lines.at(-1)) lines.push('');
        // A single word wider than the line is split instead of running off the page.
        for (const char of word) {
            if (boldTextWidth(lines.at(-1) + char, size) > maxWidth) lines.push('');
            lines[lines.length - 1] += char;
        }
    }
    return lines;
}

/** Use the first [size, maxLines] option the text fits in; the last one is the fallback. */
function fitBoldText(str, maxWidth, options) {
    const text = toPdfText(str);
    for (const [size, maxLines] of options) {
        const lines = wrapBoldText(text, size, maxWidth);
        if (lines.length <= maxLines) return { size, lines };
    }
    const [size] = options.at(-1);
    return { size, lines: wrapBoldText(text, size, maxWidth) };
}

function estimateTextWidth(text, fontSize) {
    if (!text) return 0;
    let width = 0;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (/[A-Z]/.test(c)) width += fontSize * 0.65;
        else if (/[a-z]/.test(c)) width += fontSize * 0.50;
        else if (/[0-9]/.test(c)) width += fontSize * 0.55;
        else if (c === ' ') width += fontSize * 0.28;
        else width += fontSize * 0.5;
    }
    return width;
}

function generateCertificatePdf({ t, learnerName, courseTitle, completedOn, verificationId, academicYear, instructorName }) {
    const width = 842;
    const height = 595;

    const certTitle = t('CERTIFICATE OF COMPLETION');
    const subTitle1 = t('This is proudly presented to');
    const subTitle2 = t('for successfully completing the self-paced program');
    const masteryBadge = t('FINAL ASSESSMENT PASSED WITH 100% MASTERY');
    const footerNote = t('Issued by Centre for Professional & Executive Development (CoPED), Universiti Utara Malaysia.');

    const certTitleX = Math.max(50, Math.round((width - estimateTextWidth(certTitle, 26)) / 2));
    const subTitle1X = Math.max(50, Math.round((width - estimateTextWidth(subTitle1, 13)) / 2));
    const subTitle2X = Math.max(50, Math.round((width - estimateTextWidth(subTitle2, 13)) / 2));
    const masteryX = Math.max(50, Math.round((width - estimateTextWidth(masteryBadge, 11)) / 2));
    const footerNoteX = Math.max(50, Math.round((width - estimateTextWidth(footerNote, 9)) / 2));

    const boldLines = ({ size, lines }, y, color, x = null) =>
        lines.flatMap((line, index) => [
            'BT',
            `/F2 ${size} Tf`,
            `${color} rg`,
            `${(x ?? (width - boldTextWidth(line, size)) / 2).toFixed(1)} ${(y - index * size * 1.2).toFixed(1)} Td`,
            `(${escapePdfText(line)}) Tj`,
            'ET',
        ]);
    const INK = '0.07 0.09 0.15';
    const GREEN = '0.06 0.73 0.51';
    const nameText = fitBoldText(learnerName, 720, [[28, 1], [22, 1], [17, 2], [11, 3]]);
    const titleText = fitBoldText(courseTitle, 720, [[22, 2], [18, 2], [14, 3], [11, 5]]);
    const masteryY = Math.min(250, 280 - (titleText.lines.length - 1) * titleText.size * 1.2 - 28);
    const metaText = (value, maxWidth) => fitBoldText(value, maxWidth, [[11, 2], [9, 4], [7, 7]]);

    const streamLines = [
        'q',
        '1 1 1 rg',
        `0 0 ${width} ${height} re`,
        'f',
        // Outer border
        '0.07 0.09 0.15 RG',
        '6 w',
        `24 24 ${width - 48} ${height - 48} re`,
        'S',
        // Inner soft border
        '0.89 0.91 0.94 RG',
        '1.5 w',
        `34 34 ${width - 68} ${height - 68} re`,
        'S',
        // Emerald accent divider
        '0.06 0.73 0.51 RG',
        '2 w',
        `45 ${height - 97} ${width - 90} 0 re`,
        'S',
        'Q',
        // Header
        'BT',
        '/F2 13 Tf',
        '0.4 0.45 0.52 rg',
        '50 535 Td',
        `(${escapePdfText('UNIVERSITI UTARA MALAYSIA | COPED')}) Tj`,
        'ET',
        'BT',
        '/F2 22 Tf',
        '0.07 0.09 0.15 rg',
        '50 508 Td',
        `(${escapePdfText('CoPED PULSE')}) Tj`,
        'ET',
        'BT',
        '/F2 12 Tf',
        '0.06 0.73 0.51 rg',
        '645 520 Td',
        `(${escapePdfText(t('DIGITAL CERTIFICATE'))}) Tj`,
        'ET',
        // Main certificate titles
        'BT',
        '/F2 26 Tf',
        '0.07 0.09 0.15 rg',
        `${certTitleX} 435 Td`,
        `(${escapePdfText(certTitle)}) Tj`,
        'ET',
        'BT',
        '/F1 13 Tf',
        '0.3 0.35 0.42 rg',
        `${subTitle1X} 405 Td`,
        `(${escapePdfText(subTitle1)}) Tj`,
        'ET',
        ...boldLines(nameText, nameText.lines.length > 1 ? 368 : 355, GREEN),
        'BT',
        '/F1 13 Tf',
        '0.3 0.35 0.42 rg',
        `${subTitle2X} 320 Td`,
        `(${escapePdfText(subTitle2)}) Tj`,
        'ET',
        ...boldLines(titleText, 280, INK),
        'BT',
        '/F2 11 Tf',
        '0.06 0.73 0.51 rg',
        `${masteryX} ${masteryY.toFixed(1)} Td`,
        `(${escapePdfText(masteryBadge)}) Tj`,
        'ET',
        // Metadata separator
        'q',
        '0.89 0.91 0.94 RG',
        '1 w',
        `60 180 ${width - 120} 0 re`,
        'S',
        'Q',
        // Metadata columns
        'BT',
        '/F2 9 Tf',
        '0.4 0.45 0.52 rg',
        '70 155 Td',
        `(${escapePdfText(t('ACADEMIC YEAR'))}) Tj`,
        'ET',
        ...boldLines(metaText(academicYear, 165), 137, INK, 70),
        'BT',
        '/F2 9 Tf',
        '0.4 0.45 0.52 rg',
        '250 155 Td',
        `(${escapePdfText(t('COMPLETED ON'))}) Tj`,
        'ET',
        ...boldLines(metaText(completedOn, 175), 137, INK, 250),
        'BT',
        '/F2 9 Tf',
        '0.4 0.45 0.52 rg',
        '440 155 Td',
        `(${escapePdfText(t('INSTRUCTOR'))}) Tj`,
        'ET',
        ...boldLines(metaText(instructorName, 175), 137, INK, 440),
        'BT',
        '/F2 9 Tf',
        '0.4 0.45 0.52 rg',
        '630 155 Td',
        `(${escapePdfText(t('VERIFICATION ID'))}) Tj`,
        'ET',
        ...boldLines(metaText(verificationId, 150), 137, GREEN, 630),
        // Footer note
        'BT',
        '/F1 9 Tf',
        '0.5 0.55 0.62 rg',
        `${footerNoteX} 65 Td`,
        `(${escapePdfText(footerNote)}) Tj`,
        'ET'
    ];

    const streamContent = streamLines.join('\n');
    const streamLength = new TextEncoder().encode(streamContent).length;

    const objects = [
        '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
        '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
        '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
        `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    ];

    let offset = 0;
    const header = '%PDF-1.4\n';
    offset += new TextEncoder().encode(header).length;

    const xrefEntries = ['0000000000 65535 f \n'];
    let body = '';

    for (const obj of objects) {
        xrefEntries.push(String(offset).padStart(10, '0') + ' 00000 n \n');
        body += obj;
        offset += new TextEncoder().encode(obj).length;
    }

    const startXref = offset;
    const xref = `xref\n0 ${objects.length + 1}\n${xrefEntries.join('')}`;
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    return header + body + xref + trailer;
}

export default function Certificate({ course, enrollment }) {
    const { auth } = usePage().props;
    const t = useT();
    const learnerName = auth?.user?.name || t('CoPED Learner');
    const config = LOGO_CONFIG[course.category_logo] || LOGO_CONFIG.general;
    const Emblem = config.icon;

    const completedOn = formatDate(enrollment.completed_at || enrollment.updated_at, t.isMalay ? 'ms-MY' : 'en-GB');
    const verificationId = `COPED-${enrollment.id}-${course.id}`;
    const instructorName = course.instructor?.name || t('Faculty Instructor');
    const academicYear = course.academic_year || '2026 / 2027';

    // Computers refuse file names longer than 255 characters.
    const sanitizedTitle = (course.title || t('Course')).replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80);

    const [shareNote, setShareNote] = useState('');

    const buildPdfFile = () => {
        const pdfString = generateCertificatePdf({
            t,
            learnerName,
            courseTitle: course.title || t('Course'),
            completedOn: completedOn || 'N/A',
            verificationId,
            academicYear,
            instructorName
        });

        return new File([pdfString], `CoPED-Certificate-${sanitizedTitle}.pdf`, { type: 'application/pdf' });
    };

    const downloadPdf = (file) => {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const handleSharePdf = async () => {
        setShareNote('');
        const file = buildPdfFile();

        if (navigator.canShare?.({ files: [file] })) {
            try {
                await navigator.share({ files: [file], title: t('Certificate: :title', { title: course.title }) });
                return;
            } catch (error) {
                // The learner closed the share menu.
                if (error.name === 'AbortError') {
                    return;
                }
            }
        }

        downloadPdf(file);
        setShareNote(t('This browser can’t share files directly, so the PDF was downloaded. Attach it in WhatsApp, email or another app.'));
    };

    return (
        <LearnerLayout>
            <Head title={t('Certificate: :title', { title: course.title })} />
            <style>{PRINT_CSS}</style>

            <div className="max-w-5xl mx-auto space-y-5 print:space-y-0 print:max-w-none print:p-8">
                {/* Top Action Bar (hidden in print) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
                    <CourseBackLink />
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => downloadPdf(buildPdfFile())}
                            className="inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm px-5 py-2.5 rounded-xl border border-[#059669] transition-colors duration-200"
                        >
                            <span>&#11015;</span>
                            <span>{t('Download Certificate (PDF)')}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleSharePdf}
                            className="inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-gray-800 text-white font-bold text-sm px-5 py-2.5 rounded-xl border border-[#111827] transition-colors duration-200"
                        >
                            <span aria-hidden="true">&#10150;</span>
                            <span>{t('Share PDF')}</span>
                        </button>
                    </div>
                </div>

                <p role="status" className={shareNote ? 'rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-sm font-semibold text-[#1E40AF] print:hidden' : 'sr-only'}>
                    {shareNote}
                </p>

                {/* CoPED PULSE Certificate Frame */}
                <section
                    aria-label={t('Certificate of Completion')}
                    className="relative bg-white border border-[#111827] rounded-xl p-8 print:border-4 print:p-6 break-inside-avoid"
                >
                    <div className="border border-[#E2E8F0] rounded-lg p-6 print:p-4 text-center space-y-5 print:space-y-3">
                        {/* Header: institution + subject emblem */}
                        <div className="flex items-center justify-between gap-4">
                            <div className="text-left">
                                <p className="text-[11px] font-black uppercase tracking-widest text-gray-500">
                                    UUM CoPED
                                </p>
                                <p className="font-display text-lg font-extrabold text-[#111827] leading-tight">
                                    CoPED PULSE
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-md flex items-center justify-center ${config.bg} ${config.text}`}>
                                    <Emblem className="w-6 h-6" />
                                </div>
                                <CourseLogoBadge category={course.category_logo} size="badge" />
                            </div>
                        </div>

                        <div className="border-t-2 border-[#111827] pt-5 print:pt-3 space-y-2">
                            <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">
                                {t('Certificate of Completion')}
                            </p>
                            <p className="text-sm text-gray-600">{t('This is proudly presented to')}</p>
                            <h1 className="font-display text-4xl print:text-3xl font-black text-[#111827] break-words">
                                {learnerName}
                            </h1>
                            <p className="text-sm text-gray-600">
                                {t('for successfully completing the self-paced program')}
                            </p>
                            <h2 className="font-display text-2xl print:text-xl font-extrabold text-[#111827] break-words">
                                {course.title}
                            </h2>
                            <p className="text-xs font-bold text-gray-600">
                                {t('Final Assessment passed with 100%')}
                            </p>
                        </div>

                        {/* Metadata strip */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t-2 border-[#E5E7EB] pt-4 print:pt-3 text-left">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('Academic Year')}</p>
                                <p className="text-sm font-bold text-[#111827]">{course.academic_year || '2026 / 2027'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('Completed On')}</p>
                                <p className="text-sm font-bold text-[#111827]">{completedOn || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('Instructor')}</p>
                                <p className="text-sm font-bold text-[#111827] break-words">{instructorName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('Verification ID')}</p>
                                <p className="text-sm font-black text-[#111827] font-mono break-all">{verificationId}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Industry Certification Next-Step Card */}
                {course.cert_title && (
                    <section
                        aria-label={t('Industry certification pathway')}
                        className="bg-[#FEF3C7] border border-[#F59E0B] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden"
                    >
                        <div className="flex items-start gap-3">
                            <span className="text-2xl shrink-0 print:text-xl">&#127891;</span>
                            <div>
                                <h3 className="font-display font-extrabold text-base print:text-sm text-[#111827]">
                                    {t('Industry Certification Pathway: :title', { title: course.cert_title })}
                                </h3>
                                <p className="text-xs text-gray-700 mt-0.5">
                                    {t('You have completed the CoPED preparation curriculum. Use the link below to register for your external certification exam.')}
                                </p>
                                {course.cert_url && (
                                    <p className="hidden print:block text-[10px] font-bold text-gray-700 mt-1 break-all">
                                        {course.cert_url}
                                    </p>
                                )}
                            </div>
                        </div>
                        {course.cert_url && (
                            <a
                                href={course.cert_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 bg-[#111827] hover:bg-[#3B82F6] text-white font-bold text-xs px-5 py-2.5 rounded shrink-0 transition-colors duration-200 print:hidden"
                            >
                                <span>{t('Register at :title Portal', { title: course.cert_title })}</span>
                                <span>&#8599;</span>
                            </a>
                        )}
                    </section>
                )}
            </div>
        </LearnerLayout>
    );
}
