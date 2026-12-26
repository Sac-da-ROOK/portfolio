import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkRateLimit, storePendingVerification, upsertResendContact, verifyPendingCode } from "../src/lib/subscribers";
import { notifyNewJournalEntries } from "../src/lib/journal-notifications";
import type { JournalEntry } from "../src/lib/journal";

test("verification codes are single-use, rate-limited, and failed contact creation is reported", async (t) => {
    const saved = { ...process.env };
    t.after(() => { process.env = saved; });
    Object.assign(process.env, {
        UPSTASH_REDIS_REST_URL: "https://redis.test",
        UPSTASH_REDIS_REST_TOKEN: "test-token",
        JOURNAL_VERIFICATION_SECRET: "test-secret-at-least-thirty-two-characters",
        RESEND_API_KEY: "test-api-key",
        RESEND_JOURNAL_SEGMENT_ID: "segment",
    });
    const values = new Map<string, string>();
    let contactStatus = 404;
    let createStatus = 422;
    t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url === "https://redis.test") {
            const command = JSON.parse(String(init?.body)) as (string | number)[];
            const [operation, script, , key, argument] = command;
            if (operation === "SET") {
                values.set(String(command[1]), String(command[2]));
                return Response.json({ result: "OK" });
            }
            if (operation === "EVAL" && String(script).includes("INCR")) {
                const count = Number(values.get(String(key)) ?? "0") + 1;
                values.set(String(key), String(count));
                return Response.json({ result: count });
            }
            if (operation === "EVAL" && String(script).includes("GET")) {
                const valid = values.get(String(key)) === argument;
                if (valid) values.delete(String(key));
                return Response.json({ result: valid ? 1 : 0 });
            }
            throw new Error("Unexpected Redis command");
        }
        if (url === "https://api.resend.com/contacts") return Response.json({}, { status: createStatus });
        if (url.includes("/segments/")) return Response.json({});
        if (url.startsWith("https://api.resend.com/contacts/")) {
            return Response.json({}, { status: init?.method === "PATCH" ? 200 : contactStatus });
        }
        throw new Error(`Unexpected request: ${url}`);
    });

    await storePendingVerification("Test@Example.com", "123456");
    assert.equal((await verifyPendingCode("test@example.com", "000000")).valid, false);
    assert.equal((await verifyPendingCode("test@example.com", "123456")).valid, true);
    assert.equal((await verifyPendingCode("test@example.com", "123456")).valid, false);
    assert.equal((await checkRateLimit("email", 1, 60000)).ok, true);
    assert.equal((await checkRateLimit("email", 1, 60000)).ok, false);
    await assert.rejects(upsertResendContact("test@example.com"), /could not be confirmed/);
    createStatus = 200;
    await upsertResendContact("test@example.com");
    contactStatus = 200;
    await upsertResendContact("test@example.com");
});

test("only new articles are announced, and a lost send response does not resend a queued broadcast", async (t) => {
    const saved = { ...process.env };
    t.after(() => { process.env = saved; });
    Object.assign(process.env, {
        UPSTASH_REDIS_REST_URL: "https://redis.test",
        UPSTASH_REDIS_REST_TOKEN: "test-token",
        RESEND_API_KEY: "test-api-key",
        RESEND_JOURNAL_SEGMENT_ID: "segment",
        CONTACT_EMAIL_FROM: "Journal <journal@example.com>",
        JOURNAL_SITE_URL: "https://portfolio.example",
    });
    const values = new Map<string, string>();
    const sets = new Map<string, Set<string>>();
    let status = "draft";
    let created = 0;
    let sends = 0;
    let html = "";
    t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url === "https://redis.test") {
            const command = JSON.parse(String(init?.body)) as string[];
            const [op, key, ...args] = command;
            if (op === "SET") {
                if (args.includes("NX") && values.has(key)) return Response.json({ result: null });
                values.set(key, args[0]);
                return Response.json({ result: "OK" });
            }
            if (op === "GET") return Response.json({ result: values.get(key) ?? null });
            if (op === "SADD") {
                const set = sets.get(key) ?? new Set<string>();
                args.forEach((value) => set.add(value));
                sets.set(key, set);
                return Response.json({ result: args.length });
            }
            if (op === "SMEMBERS") return Response.json({ result: [...(sets.get(key) ?? [])] });
            if (op === "EVAL") {
                const lockKey = command[3];
                if (values.get(lockKey) === command[4]) values.delete(lockKey);
                return Response.json({ result: 1 });
            }
            throw new Error("Unexpected Redis command");
        }
        if (url === "https://api.resend.com/broadcasts") {
            created++;
            html = (JSON.parse(String(init?.body)) as { html: string }).html;
            return Response.json({ id: "broadcast-1" });
        }
        if (url.endsWith("/broadcasts/broadcast-1/send")) {
            sends++;
            status = "queued";
            throw new Error("Response lost after delivery was queued");
        }
        if (url.endsWith("/broadcasts/broadcast-1")) return Response.json({ status });
        throw new Error(`Unexpected request: ${url}`);
    });

    const entry = (slug: string): JournalEntry => ({
        id: slug, slug, title: `<${slug}>`, description: "New entry", category: "Science",
        format: "Article", accent: "", notes: [],
    });
    assert.deepEqual(await notifyNewJournalEntries([entry("old")]), { initialized: true, sent: 0 });
    await assert.rejects(notifyNewJournalEntries([entry("new"), entry("old")]), /Response lost/);
    assert.match(html, /&lt;new&gt;/);
    assert.match(html, /https:\/\/portfolio\.example\/lab-journal\/new/);
    assert.match(html, /RESEND_UNSUBSCRIBE_URL/);
    assert.deepEqual(await notifyNewJournalEntries([entry("new"), entry("old")]), { initialized: false, sent: 1, remaining: 0 });
    assert.deepEqual(await notifyNewJournalEntries([entry("new"), entry("old")]), { initialized: false, sent: 0, remaining: 0 });
    assert.equal(created, 1);
    assert.equal(sends, 1);
});
