import { CAPM_LABS } from '@/Utils/capmLabs';
import { SCHOOL_ACTIVITIES } from '@/Utils/schoolActivities';
import PracticeLab from './PracticeLab';
import SchoolActivity from './SchoolActivity';

export const hasTopicActivity = (module) =>
    Boolean(CAPM_LABS[module?.activity_key] || SCHOOL_ACTIVITIES[module?.activity_key]);

/** The activity made for one topic, the same one as in the Android app. Mount with key={module.id}. */
export default function TopicActivity({ module, userId, kids, modCeria, onSolved }) {
    const activityKey = module.activity_key;

    return (
        <div className="topic-activity">
            {CAPM_LABS[activityKey] ? (
                <PracticeLab labKey={activityKey} storageKey={userId ? `coped_lab_${userId}_${module.id}` : null} />
            ) : (
                <SchoolActivity problems={SCHOOL_ACTIVITIES[activityKey]} kids={kids} modCeria={modCeria} onSolved={onSolved} />
            )}
        </div>
    );
}
