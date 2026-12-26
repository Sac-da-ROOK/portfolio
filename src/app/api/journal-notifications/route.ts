import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { notifyNewJournalEntries } from "@/lib/journal-notifications";
import { getPublishedJournalEntries } from "@/lib/journal-data";

export async function POST(request: Request) {
    const secret = process.env.JOURNAL_NOTIFICATION_SECRET?.trim();
    if (!secret || secret.length < 32) {
        return NextResponse.json({ error: "Journal notifications are not configured." }, { status: 503 });
    }
    const supplied = request.headers.get("authorization") ?? "";
    const expected = Buffer.from(`Bearer ${secret}`);
    const received = Buffer.from(supplied);
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    try {
        const entries = await getPublishedJournalEntries({ strict: true });
        return NextResponse.json(await notifyNewJournalEntries(entries));
    } catch (error) {
        console.error("Journal notification check failed.", error);
        return NextResponse.json({ error: "Journal notification check failed." }, { status: 500 });
    }
}
