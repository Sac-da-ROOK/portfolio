import crypto from "node:crypto";
import { journalRedis } from "./journal-redis";

export const VERIFICATION_TTL_MS = 10 * 60 * 1000;
export const VERIFICATION_RATE_LIMIT_MS = 60 * 1000;
export type VerificationPurpose = "subscribe" | "unsubscribe" | "replace-current" | "replace-new";

export function assertSubscriptionConfigured() {
    if (!process.env.RESEND_API_KEY?.trim() || !process.env.RESEND_JOURNAL_SEGMENT_ID?.trim() || !process.env.CONTACT_EMAIL_FROM?.trim()) {
        throw new Error("Journal subscriptions are not configured.");
    }
}

export function normalizeEmail(value: string) {
    return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
    const email = normalizeEmail(value);
    return email.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function maskEmail(value: string) {
    const normalized = normalizeEmail(value);
    const atIndex = normalized.indexOf("@");

    if (atIndex <= 0 || atIndex === normalized.length - 1) {
        return "***@***";
    }

    const localPart = normalized.slice(0, atIndex);
    const domainPart = normalized.slice(atIndex + 1);
    const [domainName, ...domainRest] = domainPart.split(".");
    const maskedLocal = localPart.length <= 2
        ? localPart[0] ?? "*"
        : `${localPart.slice(0, 2)}${"*".repeat(Math.max(1, localPart.length - 2))}`;
    const maskedDomain = domainName.length <= 2
        ? domainName
        : `${domainName.slice(0, 2)}${"*".repeat(Math.max(1, domainName.length - 2))}`;
    const tail = domainRest.length > 0 ? `.${domainRest.join(".")}` : "";

    return `${maskedLocal}@${maskedDomain}${tail}`;
}

export function generateVerificationCode() {
    return String(crypto.randomInt(100000, 1000000));
}

function privateKey(value: string) {
    const secret = process.env.JOURNAL_VERIFICATION_SECRET?.trim();
    if (!secret || secret.length < 32) throw new Error("Journal verification is not configured.");
    return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

function verificationKey(email: string, purpose: VerificationPurpose = "subscribe") {
    const key = `journal:verification:${privateKey(normalizeEmail(email))}`;
    return purpose === "subscribe" ? key : `${key}:${purpose}`;
}

function subscriptionStateKey(email: string) {
    return `journal:subscription:${privateKey(normalizeEmail(email))}`;
}

export async function checkRateLimit(key: string, limit: number, windowMs: number) {
    const script = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end; return n";
    const count = await journalRedis<number>("EVAL", script, 1, `journal:rate:${privateKey(key)}`, windowMs);
    return { ok: count <= limit, retryAfterSeconds: Math.ceil(windowMs / 1000) };
}

export async function storePendingVerification(email: string, code: string, purpose: VerificationPurpose = "subscribe") {
    const hash = privateKey(`${normalizeEmail(email)}:${code}`);
    await journalRedis("SET", verificationKey(email, purpose), hash, "PX", VERIFICATION_TTL_MS);
}

export async function verifyPendingCodes(codes: { email: string; code: string; purpose: VerificationPurpose }[]) {
    const script = "for i = 1, #KEYS do if redis.call('GET', KEYS[i]) ~= ARGV[i] then return 0 end end; for i = 1, #KEYS do redis.call('DEL', KEYS[i]) end; return 1";
    const keys = codes.map(({ email, purpose }) => verificationKey(email, purpose));
    const hashes = codes.map(({ email, code }) => privateKey(`${normalizeEmail(email)}:${code}`));
    const valid = await journalRedis<number>("EVAL", script, keys.length, ...keys, ...hashes);
    return { valid: valid === 1 };
}

export async function sendVerificationEmail(email: string, code: string, purpose: VerificationPurpose = "subscribe") {
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const sender = (process.env.CONTACT_EMAIL_FROM ?? "no-reply@portfolio.example").trim();

    if (!resendApiKey) {
        throw new Error("Email delivery is not configured. Set RESEND_API_KEY in the environment before sending subscription verification emails.");
    }

    const emailContent = {
        subscribe: {
            subject: "Verify your Lab Journal subscription",
            heading: "Verify your Lab Journal subscription",
            message: "Someone requested a subscription using this email address. Enter the verification code below to confirm.",
            expiry: "This code expires after 10 minutes. If you did not request this subscription, you can safely ignore this email.",
        },
        unsubscribe: {
            subject: "Confirm removing your Lab Journal subscription",
            heading: "Confirm subscription removal",
            message: "Someone requested to remove this email address from Lab Journal notifications. Enter the verification code below to confirm.",
            expiry: "This code expires after 10 minutes. If you did not request this change, you can safely ignore this email.",
        },
        "replace-current": {
            subject: "Confirm changing your Lab Journal email",
            heading: "Confirm your current email",
            message: "Someone requested to replace this Lab Journal email address. Enter the verification code below to confirm you control this address.",
            expiry: "This code expires after 10 minutes. If you did not request this change, you can safely ignore this email.",
        },
        "replace-new": {
            subject: "Confirm your new Lab Journal email",
            heading: "Confirm your new email",
            message: "Someone requested to use this address for Lab Journal notifications. Enter the verification code below to confirm you control it.",
            expiry: "This code expires after 10 minutes. If you did not request this change, you can safely ignore this email.",
        },
    }[purpose];

    const body = {
        from: sender,
        to: [normalizeEmail(email)],
        subject: emailContent.subject,
        text: [
            emailContent.message,
            "",
            `Verification code: ${code}`,
            "",
            emailContent.expiry,
        ].join("\n"),
        html: `
            <div style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
              <div style="max-width:640px;margin:0 auto;padding:24px;">
                <div style="background:#081a2a;border:1px solid rgba(34,211,238,0.25);border-radius:18px;overflow:hidden;box-shadow:0 14px 34px rgba(14,116,144,0.14);">
                  <div style="padding:28px 28px 18px;background:linear-gradient(135deg,rgba(34,211,238,0.12),rgba(16,185,129,0.12));border-bottom:1px solid rgba(34,211,238,0.2);">
                    <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7dd3fc;font-weight:700;">Lab Journal subscription</p>
                    <h1 style="margin:0;font-size:30px;line-height:1.2;color:#f8fafc;font-weight:700;">${emailContent.heading}</h1>
                  </div>
                  <div style="padding:28px;color:#dfeaf8;">
                    <p style="margin:0 0 14px;font-size:17px;line-height:1.7;">${emailContent.message}</p>
                    <div style="margin:24px 0;padding:22px 20px;border-radius:16px;background:linear-gradient(135deg,#0b1c2d,#0d2338);border:1px solid rgba(103,232,249,0.28);text-align:center;box-shadow:inset 0 1px 0 rgba(255,255,255,0.04);">
                      <p style="margin:0 0 10px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7dd3fc;font-weight:700;">Verification code</p>
                      <div style="font-size:34px;font-weight:800;letter-spacing:0.28em;color:#f8fafc;">${code}</div>
                    </div>
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#cbd5e1;">${emailContent.expiry}</p>
                  </div>
                </div>
              </div>
            </div>
        `,
    };

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        console.error("Resend verification email failed.", { status: response.status });

        throw new Error("The verification email could not be sent right now. Please try again in a moment.");
    }

    return { sent: true };
}

export async function upsertResendContact(email: string) {
    const normalizedEmail = normalizeEmail(email);
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const segmentId = process.env.RESEND_JOURNAL_SEGMENT_ID?.trim();

    if (!resendApiKey || !segmentId) {
        throw new Error("Journal subscriptions are not configured.");
    }

    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` };
    const contactUrl = `https://api.resend.com/contacts/${encodeURIComponent(normalizedEmail)}`;
    const existing = await fetch(contactUrl, { headers, cache: "no-store" });
    if (existing.status === 404) {
        const created = await fetch("https://api.resend.com/contacts", {
            method: "POST", headers, body: JSON.stringify({ email: normalizedEmail, unsubscribed: false }),
        });
        if (!created.ok && created.status !== 409) throw new Error("Your subscription could not be confirmed right now.");
    } else if (!existing.ok) {
        throw new Error("Your subscription could not be confirmed right now.");
    }

    const updated = await fetch(contactUrl, { method: "PATCH", headers, body: JSON.stringify({ unsubscribed: false }) });
    if (!updated.ok) throw new Error("Your subscription could not be confirmed right now.");
    const segment = await fetch(`${contactUrl}/segments/${encodeURIComponent(segmentId)}`, { method: "POST", headers });
    if (!segment.ok && segment.status !== 409) throw new Error("Your subscription could not be confirmed right now.");
    await journalRedis("SET", subscriptionStateKey(normalizedEmail), "subscribed");
}

export async function isResendContactSubscribed(email: string) {
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) throw new Error("Journal subscriptions are not configured.");

    const normalizedEmail = normalizeEmail(email);
    const subscriptionState = await journalRedis<string | null>("GET", subscriptionStateKey(normalizedEmail));
    if (subscriptionState === "removed") return false;

    const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(normalizedEmail)}`, {
        headers: { Authorization: `Bearer ${resendApiKey}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });
    if (response.status === 404) return false;
    if (!response.ok) throw new Error("Unable to check the existing subscription right now.");

    const contact: { unsubscribed?: unknown } = await response.json();
    if (typeof contact.unsubscribed !== "boolean") {
        throw new Error("Email service returned an invalid contact status.");
    }

    return !contact.unsubscribed;
}

export async function removeResendContactFromJournal(email: string) {
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const segmentId = process.env.RESEND_JOURNAL_SEGMENT_ID?.trim();
    if (!resendApiKey || !segmentId) throw new Error("Journal subscriptions are not configured.");

    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` };
    const contactUrl = `https://api.resend.com/contacts/${encodeURIComponent(normalizeEmail(email))}`;
    const removedFromSegment = await fetch(`${contactUrl}/segments/${encodeURIComponent(segmentId)}`, {
        method: "DELETE",
        headers,
    });
    if (!removedFromSegment.ok && removedFromSegment.status !== 404) {
        throw new Error("Your Lab Journal subscription could not be removed right now.");
    }
    await journalRedis("SET", subscriptionStateKey(email), "removed");
}
