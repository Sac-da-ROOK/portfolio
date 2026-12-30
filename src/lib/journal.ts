export type JournalEntry = {
    id: string;
    slug: string;
    category: string;
    title: string;
    description: string;
    format: string;
    accent: string;
    notes: string[];
    content?: string;
    date?: string;
    time?: string;
    media?: string[];
    published?: boolean;
};

export function formatJournalDateTime(date?: string, time?: string) {
    const cleanDate = typeof date === "string" && date.trim() ? date.trim() : "";
    const cleanTime = typeof time === "string" && time.trim() ? time.trim() : "";

    const displayDate = (() => {
        if (!cleanDate) {
            return "";
        }

        const match = cleanDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) {
            return cleanDate;
        }

        const [, year, month, day] = match;
        const parsed = new Date(Number(year), Number(month) - 1, Number(day));
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
        }).format(parsed);
    })();

    const displayTime = (() => {
        if (!cleanTime) {
            return "";
        }

        const match = cleanTime.match(/^(\d{1,2}):(\d{2})$/);
        if (!match) {
            return cleanTime;
        }

        const [, rawHour, rawMinute] = match;
        const hour = Number(rawHour);
        const minute = Number(rawMinute);
        const normalizedHour = hour % 12 === 0 ? 12 : hour % 12;
        const suffix = hour >= 12 ? "PM" : "AM";
        return `${normalizedHour}:${String(minute).padStart(2, "0")} ${suffix}`;
    })();

    if (!displayDate && !displayTime) {
        return "";
    }

    if (displayDate && displayTime) {
        return `${displayDate} • ${displayTime}`;
    }

    return displayDate || displayTime;
}

export function getReadingTime(content?: string) {
    const text = stripHtml(content ?? "").replace(/\s+/g, " ").trim();
    if (!text) {
        return "1 min read";
    }

    const wordCount = text.split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(wordCount / 200));
    return `${minutes} min read`;
}

export function formatJournalMeta(date?: string, time?: string, content?: string) {
    const dateTime = formatJournalDateTime(date, time);
    const readingTime = getReadingTime(content);

    if (!dateTime) {
        return readingTime;
    }

    return `${dateTime} • ${readingTime}`;
}

export function isNewJournalEntry(date?: string, time?: string) {
    const cleanDate = typeof date === "string" && date.trim() ? date.trim() : "";
    if (!cleanDate || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        return false;
    }

    const [year, month, day] = cleanDate.split("-").map(Number);
    const cleanTime = typeof time === "string" && time.trim() ? time.trim() : "00:00";
    const [hour = 0, minute = 0] = cleanTime.split(":").map(Number);

    const publishedAt = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0)).getTime();
    const ageMs = Date.now() - publishedAt;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    return ageMs >= 0 && ageMs <= sevenDaysMs;
}

export function stripHtml(value: string) {
    return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "entry";
}

export function createEntryHref(titleOrSlug: string) {
    return `/lab-journal/${slugify(titleOrSlug)}`;
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderInlineMarkdown(value: string) {
    let html = escapeHtml(value);
    const code: string[] = [];
    html = html.replace(/`([^`\n]+)`/g, (_, contents: string) => {
        code.push(`<code>${contents}</code>`);
        return `\u0000${code.length - 1}\u0000`;
    });
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2" class="journal-inline-image" />');
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    html = html.replace(/_([^_]+)_/g, "<em>$1</em>");
    return html.replace(/\u0000(\d+)\u0000/g, (_, index: string) => code[Number(index)]);
}

export function renderJournalMarkdown(markdown: string) {
    const fences: string[] = [];
    const protectedMarkdown = (markdown || "").replace(/```[^\n]*\n[\s\S]*?```/g, (block) => {
        fences.push(block);
        return `\n\n\u0000FENCE${fences.length - 1}\u0000\n\n`;
    });
    const blocks = protectedMarkdown.trim().split(/\n\s*\n/);
    const htmlBlocks: string[] = [];
    const headings: { id: string; title: string; level: 2 | 3 }[] = [];

    for (const block of blocks) {
        const trimmed = block.trim();
        if (!trimmed) {
            continue;
        }

        const heading = trimmed.match(/^(#{2,3}) ([\s\S]+)$/);
        if (heading) {
            const level = heading[1].length === 2 ? 2 : 3;
            const id = `journal-section-${headings.length + 1}`;
            const title = heading[2].replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "");
            headings.push({ id, title, level });
            htmlBlocks.push(`<h${level} id="${id}" tabindex="-1">${renderInlineMarkdown(heading[2])}</h${level}>`);
            continue;
        }

        if (trimmed.startsWith("# ")) {
            htmlBlocks.push(`<h1>${renderInlineMarkdown(trimmed.slice(2))}</h1>`);
            continue;
        }

        if (trimmed.startsWith("> ")) {
            htmlBlocks.push(`<blockquote>${renderInlineMarkdown(trimmed.slice(2))}</blockquote>`);
            continue;
        }

        if (trimmed.startsWith("- ")) {
            const items = block
                .split(/\n/)
                .map((line) => line.trim())
                .filter((line) => line.startsWith("- "))
                .map((line) => `<li>${renderInlineMarkdown(line.slice(2))}</li>`)
                .join("");
            htmlBlocks.push(`<ul>${items}</ul>`);
            continue;
        }

        const fence = trimmed.match(/^\u0000FENCE(\d+)\u0000$/);
        if (fence) {
            const code = fences[Number(fence[1])].replace(/^```[^\n]*\n|```$/g, "").replace(/\n$/, "");
            htmlBlocks.push(`<pre><code>${escapeHtml(code)}</code></pre>`);
            continue;
        }

        const lines = trimmed.split("\n");
        if (lines.length >= 2 && /^\|?[\s:|-]+\|?\s*$/.test(lines[1]) && lines[0].includes("|")) {
            const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
            const header = cells(lines[0]).map((cell) => `<th scope="col">${renderInlineMarkdown(cell)}</th>`).join("");
            const rows = lines.slice(2).map((line) => `<tr>${cells(line).map((cell) => `<td>${renderInlineMarkdown(cell)}</td>`).join("")}</tr>`).join("");
            htmlBlocks.push(`<table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table>`);
            continue;
        }

        const paragraphs = trimmed
            .split(/\n/)
            .filter((line) => line.trim())
            .map((line) => renderInlineMarkdown(line.trim()))
            .join("<br />");

        htmlBlocks.push(`<p>${paragraphs}</p>`);
    }

    return { html: htmlBlocks.join("\n"), headings };
}

export function renderMarkdownToHtml(markdown: string) {
    return renderJournalMarkdown(markdown).html;
}
