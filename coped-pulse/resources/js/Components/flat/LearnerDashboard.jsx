import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { CheckIcon, TargetIcon, TrophyIcon } from '@/Components/flat/icons';

const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export default function LearnerDashboard({ stats = {}, completedEnrollments = [] }) {
    const [weeklyGoal, setWeeklyGoal] = useState('regular');
    const [goalReminder, setGoalReminder] = useState(false);

    useEffect(() => {
        const savedGoal = localStorage.getItem('coped_weekly_goal');
        if (savedGoal) setWeeklyGoal(savedGoal);
        const savedReminder = localStorage.getItem('coped_goal_reminder');
        if (savedReminder !== null) setGoalReminder(savedReminder === 'true');
    }, []);

    const handleSelectGoal = (goalId) => {
        setWeeklyGoal(goalId);
        localStorage.setItem('coped_weekly_goal', goalId);
    };

    const handleToggleReminder = (checked) => {
        setGoalReminder(checked);
        localStorage.setItem('coped_goal_reminder', String(checked));
    };

    const modulesCompletedCount = stats.modules_completed || 0;
    const certificatesEarnedCount = stats.completed || completedEnrollments.length;
    const totalXp = (modulesCompletedCount * 50) + (certificatesEarnedCount * 200);
    const xpRewardThreshold = 500;
    const xpProgressPct = Math.min(100, Math.round((totalXp / xpRewardThreshold) * 100));

    return (
        <div className="space-y-5">
            <div>
                <h2 className="font-display font-extrabold text-2xl text-[#0F172A]">
                    Learner Dashboard
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                    Manage your weekly learning goal, records, and achievement points.
                </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
                <section className="bg-white border-2 border-[#E5E7EB] rounded-lg p-6 space-y-5">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <TargetIcon className="w-5 h-5 text-[#3B82F6]" />
                            <h3 className="font-display font-extrabold text-lg text-[#111827]">
                                Set a weekly learning goal
                            </h3>
                        </div>
                        <p className="text-xs text-gray-600">
                            Learners who set a goal are 75% more likely to finish.
                        </p>
                    </div>

                    <div className="space-y-2.5">
                        {[
                            { id: 'casual', title: 'Casual', subtitle: '1 day a week' },
                            { id: 'regular', title: 'Regular', subtitle: '3 days a week' },
                            { id: 'intense', title: 'Intense', subtitle: '5 days a week' },
                        ].map((goal) => {
                            const active = weeklyGoal === goal.id;
                            return (
                                <button
                                    key={goal.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => handleSelectGoal(goal.id)}
                                    className={`w-full text-left p-3 rounded-md border-2 transition-colors flex items-center justify-between ${
                                        active
                                            ? 'border-[#111827] bg-[#F3F4F6] text-[#111827] font-bold'
                                            : 'border-[#E5E7EB] bg-white text-gray-700 hover:border-gray-400'
                                    }`}
                                >
                                    <div>
                                        <p className="text-sm font-bold">{goal.title}</p>
                                        <p className="text-xs text-gray-500">{goal.subtitle}</p>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                                            active
                                                ? 'border-[#111827] bg-[#111827] text-white'
                                                : 'border-[#E5E7EB]'
                                        }`}
                                    >
                                        {active && <CheckIcon className="h-3 w-3 text-white" />}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <label className="flex items-center gap-2.5 cursor-pointer pt-2 border-t-2 border-[#E5E7EB]">
                        <input
                            type="checkbox"
                            checked={goalReminder}
                            onChange={(e) => handleToggleReminder(e.target.checked)}
                            className="w-4 h-4 rounded border-2 border-[#E5E7EB] text-[#111827] focus:ring-0 focus:outline-none cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-gray-700">
                            Set a goal reminder
                        </span>
                    </label>
                </section>

                <section className="bg-white border-2 border-[#E5E7EB] rounded-lg p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <TrophyIcon className="w-5 h-5 text-[#10B981]" />
                            <h3 className="font-display font-extrabold text-lg text-[#111827]">
                                My Learner Records
                            </h3>
                        </div>
                        <span className="bg-[#10B981] text-white text-xs font-black px-2 py-0.5 rounded">
                            {completedEnrollments.length}
                        </span>
                    </div>

                    <p className="text-xs text-gray-600">
                        Official verifiable records earned upon passing with 100%.
                    </p>

                    {completedEnrollments.length > 0 ? (
                        <ul className="space-y-3 pt-2">
                            {completedEnrollments.map((item) => (
                                <li
                                    key={item.id}
                                    className="p-3 bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md space-y-2"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <h4 className="font-display font-bold text-sm text-[#111827] line-clamp-1">
                                            {item.course?.title}
                                        </h4>
                                        <span className="bg-emerald-50 text-[#059669] border border-[#10B981] text-[9px] font-black uppercase px-2 py-0.5 rounded shrink-0">
                                            VERIFIED RECORD
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                                        <span>Passed on {formatDate(item.completed_at)}</span>
                                        <div className="flex items-center gap-3">
                                            <Link
                                                href={route('learner.course.learn', item.course?.id)}
                                                className="font-bold text-[#111827] hover:underline"
                                            >
                                                Review
                                            </Link>
                                            <Link
                                                href={route('learner.course.certificate', item.course?.id)}
                                                className="font-bold text-[#065F46] hover:underline"
                                            >
                                                🎓 Certificate
                                            </Link>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="py-8 px-4 text-center border-2 border-dashed border-[#E5E7EB] rounded-md bg-[#F9FAFB]">
                            <p className="text-xs text-gray-500 leading-relaxed">
                                No records yet. Course records are created once you pass the Final Assessment with 100%.
                            </p>
                        </div>
                    )}
                </section>

                <section className="bg-white border-2 border-[#E5E7EB] rounded-lg p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-xl" aria-hidden="true">⚡</span>
                            <h3 className="font-display font-extrabold text-lg text-[#111827]">
                                Achievement Points
                            </h3>
                        </div>
                        <span className="bg-[#111827] text-white text-xs font-black px-2.5 py-1 rounded">
                            {totalXp} XP
                        </span>
                    </div>

                    <p className="text-xs text-gray-600">
                        +50 XP per chapter · +200 XP per certificate · Unlock CoPED course discount vouchers at 500 XP.
                    </p>

                    <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                            <span>Reward Progress</span>
                            <span>{totalXp} / {xpRewardThreshold} XP</span>
                        </div>
                        <div
                            className="w-full bg-[#F3F4F6] border border-[#E5E7EB] h-2.5 rounded-full overflow-hidden"
                            role="progressbar"
                            aria-valuenow={xpProgressPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Achievement points progress"
                        >
                            <div
                                className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                                style={{ width: `${xpProgressPct}%` }}
                            />
                        </div>
                    </div>

                    {totalXp >= xpRewardThreshold ? (
                        <div className="p-3 bg-[#ECFDF5] border border-[#10B981] rounded text-xs font-bold text-[#065F46]">
                            🎉 Milestone Achieved: You have unlocked a CoPED course discount voucher! Contact program administration to redeem.
                        </div>
                    ) : (
                        <p className="text-[11px] text-gray-500">
                            Earn {xpRewardThreshold - totalXp} more XP to reach your first training discount voucher.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}
