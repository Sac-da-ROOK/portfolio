import type { JournalEntry } from "./journal";

function escapeXml(value: string) {
    return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]!);
}

export function journalFeedDate(date: string, time: string) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const clock = /^(\d{1,2}):(\d{2})$/.exec(time);
    if (!match || !clock) throw new Error(`Invalid journal date or time: ${date} ${time}`);
    const [, year, month, day] = match;
    const desired = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(clock[1]), Number(clock[2]));
    const calendar = new Date(desired);
    if (calendar.getUTCFullYear() !== Number(year) || calendar.getUTCMonth() !== Number(month) - 1 || calendar.getUTCDate() !== Number(day) || Number(clock[1]) > 23 || Number(clock[2]) > 59) {
        throw new Error(`Invalid journal date or time: ${date} ${time}`);
    }
    const formatter = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    let timestamp = desired;
    for (let i = 0; i < 3; i++) {
        const parts = Object.fromEntries(formatter.formatToParts(timestamp).map((part) => [part.type, part.value]));
        const represented = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute));
        if (represented === desired) return new Date(timestamp).toUTCString();
        timestamp += desired - represented;
    }
    throw new Error(`Cannot resolve journal date in Central Time: ${date} ${time}`);
}

export function createJournalFeed(entries: JournalEntry[], siteUrl: string) {
    const site = new URL(siteUrl);
    const link = (pathname: string) => new URL(pathname, site).href;
    const items = entries.filter((entry) => entry.published).map((entry) => {
        if (!entry.date || !entry.time) throw new Error(`Missing publication date or time for ${entry.slug}`);
        const url = link(`/lab-journal/${encodeURIComponent(entry.slug)}`);
        return `<item><title>${escapeXml(entry.title)}</title><link>${escapeXml(url)}</link><guid isPermaLink="true">${escapeXml(url)}</guid><description>${escapeXml(entry.description)}</description><pubDate>${journalFeedDate(entry.date, entry.time)}</pubDate></item>`;
    }).join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>The Lab Journal</title><link>${escapeXml(link("/lab-journal"))}</link><description>Published articles from the Lab Journal.</description>\n${items}\n</channel></rss>`;
}
