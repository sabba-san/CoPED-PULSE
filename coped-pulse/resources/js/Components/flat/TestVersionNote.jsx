/** Shown on a course that is open for people to test. */
export default function TestVersionNote({ onOpenChat = null }) {
    return (
        <p role="note" className="rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-4 py-3 text-sm leading-relaxed text-[#78350F]">
            <strong className="font-extrabold">Test version.</strong> Some steps may look different on your device. Tell us what you find in{' '}
            {onOpenChat ? (
                <button type="button" onClick={onOpenChat} className="font-bold underline">
                    Chat with Instructor
                </button>
            ) : (
                'Chat with Instructor'
            )}
            .
        </p>
    );
}
