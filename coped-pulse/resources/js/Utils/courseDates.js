/** The local day of a course date ("2027-01-15"), how many days are left, and its badge. */
export function describeCourseDate(dueOn) {
    const day = new Date(`${dueOn}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.round((day - today) / 86400000);
    const label =
        daysLeft < 0 ? 'Passed' : daysLeft === 0 ? 'Due today' : `Due in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`;
    const badgeClass =
        daysLeft < 0
            ? 'bg-gray-100 text-gray-600 border-gray-200'
            : daysLeft <= 3
            ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            : 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]';

    return { day, daysLeft, label, badgeClass };
}
