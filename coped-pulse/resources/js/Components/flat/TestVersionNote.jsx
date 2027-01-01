import { useT } from '@/i18n/courseMalay';

/** Shown on a course that is open for people to test. */
export default function TestVersionNote({ onOpenChat = null }) {
    const t = useT();

    return (
        <p role="note" className="rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-4 py-3 text-sm leading-relaxed text-[#78350F]">
            <strong className="font-extrabold">{t('Test version.')}</strong> {t('Some steps may look different on your device. Tell us what you find in')}{' '}
            {onOpenChat ? (
                <button type="button" onClick={onOpenChat} className="font-bold underline">
                    {t('Chat with Instructor')}
                </button>
            ) : (
                t('Chat with Instructor')
            )}
            .
        </p>
    );
}
