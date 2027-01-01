import { useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/Preferences';

const isPptx = (url) => /\.pptx(\?|#|$)/i.test(url || '');

/**
 * Previews a PowerPoint/Word file. Uses the server-made PDF copy ("<file>.pdf") when it
 * exists, otherwise draws .pptx slides in the browser. Always offers the original download.
 */
export default function OfficePreview({ url, title, kind, heightClass = 'h-[500px]' }) {
    const t = useT();
    const pdfUrl = `${url}.pdf`;
    const [hasPdf, setHasPdf] = useState(false);
    const [checked, setChecked] = useState(false);
    const [slideError, setSlideError] = useState(false);
    const [slideLoading, setSlideLoading] = useState(false);
    const slideRef = useRef(null);
    const canRenderSlides = kind === 'ppt' && isPptx(url);

    useEffect(() => {
        let active = true;
        setHasPdf(false);
        setChecked(false);
        fetch(pdfUrl, { method: 'HEAD' })
            .then((response) => {
                if (active) {
                    setHasPdf(response.ok);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (active) {
                    setChecked(true);
                }
            });

        return () => {
            active = false;
        };
    }, [pdfUrl]);

    useEffect(() => {
        if (!checked || hasPdf || !canRenderSlides || !slideRef.current) {
            return undefined;
        }

        let active = true;
        const container = slideRef.current;
        container.innerHTML = '';
        setSlideError(false);
        setSlideLoading(true);

        (async () => {
            try {
                const [{ init }, buffer] = await Promise.all([
                    import('pptx-preview'),
                    fetch(url).then((response) => {
                        if (!response.ok) {
                            throw new Error('download failed');
                        }
                        return response.arrayBuffer();
                    }),
                ]);

                if (!active) {
                    return;
                }

                const width = Math.max(320, Math.floor(container.clientWidth || 800));
                const previewer = init(container, { width, height: Math.round((width * 9) / 16), mode: 'list' });
                await previewer.preview(buffer);
            } catch {
                if (active) {
                    setSlideError(true);
                }
            } finally {
                if (active) {
                    setSlideLoading(false);
                }
            }
        })();

        return () => {
            active = false;
            container.innerHTML = '';
        };
    }, [checked, hasPdf, canRenderSlides, url]);

    return (
        <div className="space-y-3">
            <div className="p-3 bg-white border-2 border-[#E5E7EB] rounded-md flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-gray-700 truncate">
                    {kind === 'ppt' ? 'PowerPoint' : 'Word'}: {title}
                </span>
                <a
                    href={url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#111827] hover:bg-gray-800 text-white font-extrabold text-xs rounded transition-colors shrink-0"
                >
                    {t('topic.downloadFile')}
                </a>
            </div>

            {hasPdf && (
                <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-white">
                    <iframe src={pdfUrl} title={title} className={`w-full ${heightClass} border-0`} />
                </div>
            )}

            {checked && !hasPdf && canRenderSlides && (
                <div className="border-2 border-[#E5E7EB] rounded-md bg-[#F3F4F6] p-2 max-h-[70vh] overflow-y-auto">
                    {slideLoading && <p className="p-4 text-xs font-semibold text-gray-500">{t('topic.slidesLoading')}</p>}
                    {slideError && <p className="p-4 text-xs font-semibold text-red-600">{t('topic.slidesError')}</p>}
                    <div ref={slideRef} className="w-full" />
                </div>
            )}
        </div>
    );
}
