import { randomUUID } from "node:crypto";
import { journalRedis } from "./journal-redis";
import type { JournalEntry } from "./journal";

const knownKey = "journal:notifications:known";
const initializedKey = "journal:notifications:initialized";
const lockKey = "journal:notifications:lock";

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character] ?? character);
}

async function resend(path: string, method: "GET" | "POST", body?: object): Promise<Record<string, unknown>> {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) throw new Error("Email delivery is not configured.");
    const response = await fetch(`https://api.resend.com${path}`, {
        method,
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Notification email service failed (${response.status}).`);
    return response.json();
}

async function notifyEntry(entry: JournalEntry) {
    const segmentId = process.env.RESEND_JOURNAL_SEGMENT_ID?.trim();
    const from = process.env.CONTACT_EMAIL_FROM?.trim();
    const siteUrl = process.env.JOURNAL_SITE_URL?.trim();
    if (!segmentId || !from || !siteUrl) throw new Error("Journal notification settings are incomplete.");
    const base = new URL(siteUrl);
    if (base.protocol !== "https:" && base.hostname !== "localhost") throw new Error("Journal site URL must use HTTPS.");
    const link = new URL(`/lab-journal/${encodeURIComponent(entry.slug)}`, base).toString();
    const broadcastKey = `journal:notifications:broadcast:${entry.slug}`;
    let id = await journalRedis<string | null>("GET", broadcastKey);

    if (!id) {
        const title = escapeHtml(entry.title);
        const result = await resend("/broadcasts", "POST", {
            segment_id: segmentId,
            from,
            subject: `New Lab Journal article: ${entry.title}`,
            html: `<p>A new Lab Journal article is available:</p><h1>${title}</h1><p>${escapeHtml(entry.description)}</p><p><a href="${escapeHtml(link)}">Read the article</a></p><p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a></p>`,
            text: `New Lab Journal article: ${entry.title}\n\n${entry.description}\n\nRead: ${link}\n\nUnsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`,
        });
        if (typeof result.id !== "string" || !result.id) throw new Error("The email service did not return a broadcast ID.");
        id = result.id;
        await journalRedis("SET", broadcastKey, id);
    }

    const broadcast = await resend(`/broadcasts/${encodeURIComponent(id)}`, "GET");
    if (broadcast.status === "draft") {
        await resend(`/broadcasts/${encodeURIComponent(id)}/send`, "POST", {});
    } else if (broadcast.status !== "queued" && broadcast.status !== "sent" && broadcast.status !== "scheduled") {
        throw new Error(`Broadcast is in an unexpected state: ${String(broadcast.status)}.`);
    }
    await journalRedis("SADD", knownKey, entry.slug);
}

export async function notifyNewJournalEntries(entries: JournalEntry[]) {
    const lock = randomUUID();
    const acquired = await journalRedis<string | null>("SET", lockKey, lock, "NX", "EX", 300);
    if (acquired !== "OK") throw new Error("A journal notification check is already running.");

    try {
        if (!entries.length) throw new Error("No published journal entries were found; notification state was not changed.");
        const initialized = await journalRedis<string | null>("GET", initializedKey);
        if (!initialized) {
            await journalRedis("SADD", knownKey, ...entries.map((entry) => entry.slug));
            await journalRedis("SET", initializedKey, "1");
            return { initialized: true, sent: 0 };
        }

        const known = new Set(await journalRedis<string[]>("SMEMBERS", knownKey));
        const pending = entries.filter((entry) => !known.has(entry.slug)).reverse();
        for (const entry of pending.slice(0, 2)) await notifyEntry(entry);
        return { initialized: false, sent: Math.min(pending.length, 2), remaining: Math.max(0, pending.length - 2) };
    } finally {
        await journalRedis("EVAL", "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end; return 0", 1, lockKey, lock);
    }
}
