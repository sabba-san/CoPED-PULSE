import React, { useState } from 'react';
import { FilePdf, FilePpt, FileDoc, Paperclip } from '@phosphor-icons/react';
import { openMaterial } from '../data/fileStore';
import { useI18n } from '../i18n/I18nContext';
import { formatFileSize } from '../screens/instructor/AssignmentManager';
import { FieldError } from '../screens/instructor/instructorUi';

export function MaterialIcon({ fileName, ...props }) {
  const Icon = /\.pdf$/i.test(fileName) ? FilePdf : /\.pptx?$/i.test(fileName) ? FilePpt : FileDoc;
  return <Icon weight="duotone" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" {...props} />;
}

/** Files the instructor uploaded for this module. */
export function MaterialsCard({ materials }) {
  const { t } = useI18n();
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState(null); // { id, text }

  const open = async (material) => {
    setOpening(material.id);
    setError(null);
    const problem = await openMaterial(material);
    setOpening(null);
    if (problem) setError({ id: material.id, text: t(`material.${problem}`) });
  };

  return (
    <section data-testid="materials" className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated p-4 space-y-3">
      <h3 className="font-display text-[15px] font-bold text-[var(--text-primary)] flex items-center gap-2">
        <Paperclip size={18} weight="bold" className="text-[var(--accent-text)]" aria-hidden="true" />
        {t('material.title')}
      </h3>
      <ul className="space-y-2">
        {materials.map((material) => (
          <li key={material.id}>
            <button
              type="button"
              data-action="open-material"
              disabled={Boolean(opening)}
              onClick={() => open(material)}
              className="pressable w-full min-h-12 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-3 text-left disabled:opacity-60"
            >
              <MaterialIcon fileName={material.fileName} size={22} />
              <span className="min-w-0 flex-1 font-display text-[13.5px] font-semibold text-[var(--text-primary)] break-words line-clamp-2">{material.fileName}</span>
              <span className="shrink-0 text-[12px] text-[var(--text-secondary)]">
                {opening === material.id ? t('material.opening') : formatFileSize(material.size)}
              </span>
            </button>
            <FieldError message={error?.id === material.id && error.text} />
          </li>
        ))}
      </ul>
    </section>
  );
}
