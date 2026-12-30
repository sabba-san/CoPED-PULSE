/**
 * Tokenizes instructor-authored study guide text into renderable blocks:
 * "###"/"####" headings, "- " bullets, "1. " numbered lines, **bold** and `code` spans.
 * shortcut: not a full markdown parser (no links, tables or nesting); swap for a markdown lib if authors need more.
 */
export function splitInline(text) {
    return String(text)
        .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
        .filter(Boolean)
        .map((part) => {
            if (/^\*\*[^*]+\*\*$/.test(part)) return { bold: true, text: part.slice(2, -2) };
            if (/^`[^`]+`$/.test(part)) return { code: true, text: part.slice(1, -1) };
            return { text: part };
        });
}

export function parseGuide(text) {
    if (!text || typeof text !== 'string') return [];

    return text.split(/\r?\n/).map((raw) => {
        const line = raw.trim();
        if (!line) return { type: 'gap' };

        let m = line.match(/^#{1,6}\s+(.*)$/);
        if (m) return { type: 'heading', parts: splitInline(m[1]) };

        m = line.match(/^[-*]\s+(.*)$/);
        if (m) return { type: 'bullet', parts: splitInline(m[1]) };

        m = line.match(/^(\d+)\.\s+(.*)$/);
        if (m) return { type: 'numbered', marker: m[1], parts: splitInline(m[2]) };

        return { type: 'text', parts: splitInline(line) };
    });
}

