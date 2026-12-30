import { useRef, useState } from 'react';
import { useT } from '@/i18n/Preferences';

export const ASSIGNMENT_FILE_TYPES = [
    { key: 'pdf', labelKey: 'assignment.type.pdf', label: 'PDF', hint: '.pdf' },
    { key: 'word', labelKey: 'assignment.type.word', label: 'Word / text', hint: '.doc .docx .odt .rtf' },
    { key: 'powerpoint', labelKey: 'assignment.type.powerpoint', label: 'PowerPoint', hint: '.ppt .pptx' },
    { key: 'excel', labelKey: 'assignment.type.excel', label: 'Excel / CSV', hint: '.xls .xlsx .csv' },
    { key: 'image', labelKey: 'assignment.type.image', label: 'Images', hint: '.jpg .png' },
    { key: 'archive', labelKey: 'assignment.type.archive', label: 'ZIP archive', hint: '.zip' },
];

const pad = (n) => String(n).padStart(2, '0');

/** ISO string from the server → value for a datetime-local input, in the browser's time zone. */
const toLocalInput = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** datetime-local value → ISO string so the server stores the exact moment the instructor meant. */
const toIso = (local) => {
    if (!local) return null;
    const d = new Date(local);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const inputClass =
    'block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none';

/**
 * Instructor settings for an assignment: what learners must hand in, when, and which files are accepted.
 * `initial` holds the saved assignment when editing, or nothing when creating.
 */
export default function AssignmentSettingsForm({ initial = null, onSubmit, onCancel, saving = false, errors = {}, submitLabel = null }) {
    const t = useT();
    const [values, setValues] = useState(() => ({
        title: initial?.title ?? '',
        instructions: initial?.instructions ?? '',
        opens_at: toLocalInput(initial?.opens_at),
        due_at: toLocalInput(initial?.due_at),
        allow_late: Boolean(initial?.allow_late),
        allowed_types: initial?.allowed_types ?? ['pdf', 'word'],
        max_files: initial?.max_files ?? 1,
        max_grade: initial?.max_grade ?? 100,
        require_declaration: initial?.require_declaration ?? true,
    }));

    const [newFiles, setNewFiles] = useState([]);
    const [removed, setRemoved] = useState([]);
    const fileInput = useRef(null);
    const savedFiles = (initial?.question_files ?? []).filter((f) => !removed.includes(f.index));
    const fileSlots = 5 - savedFiles.length - newFiles.length;

    const addFiles = (list) => setNewFiles((current) => [...current, ...Array.from(list)].slice(0, 5 - savedFiles.length));

    const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));

    const toggleType = (key) =>
        set('allowed_types', values.allowed_types.includes(key) ? values.allowed_types.filter((t) => t !== key) : [...values.allowed_types, key]);

    const submit = (e) => {
        e.preventDefault();
        onSubmit({
            ...values,
            opens_at: toIso(values.opens_at),
            due_at: toIso(values.due_at),
            max_files: Number(values.max_files),
            max_grade: Number(values.max_grade),
            question_files: newFiles,
            remove_attachments: removed,
        });
    };

    const error = (key) => errors[key] && <p className="mt-1 text-xs font-medium text-red-600">{errors[key]}</p>;

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.title')}</label>
                <input type="text" value={values.title} onChange={(e) => set('title', e.target.value)} placeholder={t('assignment.form.titlePh')} className={inputClass} />
                {error('title')}
            </div>

            <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.instructions')}</label>
                <textarea
                    rows={4}
                    value={values.instructions}
                    onChange={(e) => set('instructions', e.target.value)}
                    placeholder={t('assignment.form.instructionsPh')}
                    className={inputClass}
                />
                {error('instructions')}
            </div>

            <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.questionFiles')}</label>
                <p className="mb-2 text-[11px] text-gray-500">{t('assignment.form.questionHint')}</p>
                {(savedFiles.length > 0 || newFiles.length > 0) && (
                    <ul className="mb-2 space-y-1">
                        {savedFiles.map((f) => (
                            <li key={`saved-${f.index}`} className="flex items-center justify-between gap-2 px-3 py-2 bg-white border-2 border-[#E5E7EB] rounded-md text-xs font-semibold text-[#111827]">
                                <span className="truncate">{f.name}</span>
                                <button type="button" onClick={() => setRemoved((r) => [...r, f.index])} className="text-red-600 font-bold">{t('assignment.remove')}</button>
                            </li>
                        ))}
                        {newFiles.map((f, i) => (
                            <li key={`new-${i}`} className="flex items-center justify-between gap-2 px-3 py-2 bg-white border-2 border-[#10B981] rounded-md text-xs font-semibold text-[#111827]">
                                <span className="truncate">{f.name}</span>
                                <button type="button" onClick={() => setNewFiles((c) => c.filter((_, n) => n !== i))} className="text-red-600 font-bold">{t('assignment.remove')}</button>
                            </li>
                        ))}
                    </ul>
                )}
                <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={fileSlots <= 0}
                    className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md disabled:opacity-50"
                >
                    {t('assignment.form.chooseFiles')}
                </button>
                {error('question_files')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.opens')}</label>
                    <input type="datetime-local" value={values.opens_at} onChange={(e) => set('opens_at', e.target.value)} className={inputClass} />
                    {error('opens_at')}
                </div>
                <div>
                    <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.dueOptional')}</label>
                    <input type="datetime-local" value={values.due_at} onChange={(e) => set('due_at', e.target.value)} className={inputClass} />
                    {error('due_at')}
                </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                <input type="checkbox" checked={values.allow_late} onChange={(e) => set('allow_late', e.target.checked)} className="accent-[#10B981]" />
                {t('assignment.form.allowLate')}
            </label>

            <div>
                <p className="block text-xs font-bold text-[#111827] mb-2">{t('assignment.form.fileTypes')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ASSIGNMENT_FILE_TYPES.map((type) => (
                        <label key={type.key} className="flex items-center gap-2 px-3 py-2 bg-white border-2 border-[#E5E7EB] rounded-md text-xs font-semibold text-[#111827] cursor-pointer">
                            <input type="checkbox" checked={values.allowed_types.includes(type.key)} onChange={() => toggleType(type.key)} className="accent-[#10B981]" />
                            <span>{type.labelKey ? t(type.labelKey) : type.label}</span>
                            <span className="text-gray-500 font-medium">{type.hint}</span>
                        </label>
                    ))}
                </div>
                {error('allowed_types')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.maxFiles')}</label>
                    <select value={values.max_files} onChange={(e) => set('max_files', e.target.value)} className={inputClass}>
                        {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>{n}</option>
                        ))}
                    </select>
                    <p className="mt-1 text-[11px] text-gray-500">{t('assignment.form.maxSize')}</p>
                    {error('max_files')}
                </div>
                <div>
                    <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.form.maxGrade')}</label>
                    <input type="number" min="1" max="1000" value={values.max_grade} onChange={(e) => set('max_grade', e.target.value)} className={inputClass} />
                    {error('max_grade')}
                </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                <input type="checkbox" checked={values.require_declaration} onChange={(e) => set('require_declaration', e.target.checked)} className="accent-[#10B981]" />
                {t('assignment.form.declaration')}
            </label>

            <div className="flex justify-end gap-2 pt-1">
                {onCancel && (
                    <button type="button" onClick={onCancel} disabled={saving} className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md disabled:opacity-50">
                        {t('common.cancel')}
                    </button>
                )}
                <button
                    type="button"
                    onClick={submit}
                    disabled={saving || !values.title.trim() || values.allowed_types.length === 0}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                >
                    {saving ? t('assignment.saving') : (submitLabel ?? t('assignment.form.save'))}
                </button>
            </div>
        </div>
    );
}
