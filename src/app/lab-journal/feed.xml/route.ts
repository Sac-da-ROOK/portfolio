import { getPublishedJournalEntries } from "@/lib/journal-data";
import { createJournalFeed } from "@/lib/journal-feed";

export const dynamic = "force-dynamic";

export async function GET() {
    const entries = await getPublishedJournalEntries({ strict: true });
    const xml = createJournalFeed(entries, process.env.NEXT_PUBLIC_SITE_URL ?? "https://aarushsrivastava.dev");
    return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
