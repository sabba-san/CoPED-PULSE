import { isModCeria } from '@/Utils/courseGroups';

export default function ModCeriaBadge({ course }) {
    return isModCeria(course) ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#111827] bg-[#0369A1] px-2 py-0.5 text-[10px] font-black text-white">
            <span aria-hidden="true">🌈</span> MOD CERIA
        </span>
    ) : null;
}
