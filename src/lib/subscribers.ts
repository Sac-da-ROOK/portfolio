import crypto from "node:crypto";
import { journalRedis } from "./journal-redis";

export const VERIFICATION_TTL_MS = 10 * 60 * 1000;
export const VERIFICATION_RATE_LIMIT_MS = 60 * 1000;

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

function verificationKey(email: string) {
    return `journal:verification:${privateKey(normalizeEmail(email))}`;
}

export async function checkRateLimit(key: string, limit: number, windowMs: number) {
    const script = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end; return n";
    const count = await journalRedis<number>("EVAL", script, 1, `journal:rate:${privateKey(key)}`, windowMs);
    return { ok: count <= limit, retryAfterSeconds: Math.ceil(windowMs / 1000) };
}

export async function storePendingVerification(email: string, code: string) {
    const hash = privateKey(`${normalizeEmail(email)}:${code}`);
    await journalRedis("SET", verificationKey(email), hash, "PX", VERIFICATION_TTL_MS);
}

export async function verifyPendingCode(email: string, code: string) {
    const script = "if redis.call('GET', KEYS[1]) == ARGV[1] then redis.call('DEL', KEYS[1]); return 1 end; return 0";
    const hash = privateKey(`${normalizeEmail(email)}:${code}`);
    const valid = await journalRedis<number>("EVAL", script, 1, verificationKey(email), hash);
    return { valid: valid === 1 };
}

export async function sendVerificationEmail(email: string, code: string) {
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const sender = (process.env.CONTACT_EMAIL_FROM ?? "no-reply@portfolio.example").trim();

    if (!resendApiKey) {
        throw new Error("Email delivery is not configured. Set RESEND_API_KEY in the environment before sending subscription verification emails.");
    }

    const body = {
        from: sender,
        to: [normalizeEmail(email)],
        subject: "Verify your Lab Journal subscription",
        text: [
            "Someone requested a subscription using this email address.",
            "Enter the verification code below to confirm.",
            "",
            `Verification code: ${code}`,
            "",
            "This code expires after 10 minutes.",
            "If you did not request this, you can ignore this email."
        ].join("\n"),
        html: `
            <div style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
              <div style="max-width:640px;margin:0 auto;padding:24px;">
                <div style="background:#081a2a;border:1px solid rgba(34,211,238,0.25);border-radius:18px;overflow:hidden;box-shadow:0 14px 34px rgba(14,116,144,0.14);">
                  <div style="padding:28px 28px 18px;background:linear-gradient(135deg,rgba(34,211,238,0.12),rgba(16,185,129,0.12));border-bottom:1px solid rgba(34,211,238,0.2);">
                    <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7dd3fc;font-weight:700;">Lab Journal subscription</p>
                    <h1 style="margin:0;font-size:30px;line-height:1.2;color:#f8fafc;font-weight:700;">Verify your Lab Journal subscription</h1>
                  </div>
                  <div style="padding:28px;color:#dfeaf8;">
                    <p style="margin:0 0 14px;font-size:17px;line-height:1.7;">Someone requested a subscription using this email address. Enter the verification code below to confirm.</p>
                    <div style="margin:24px 0;padding:22px 20px;border-radius:16px;background:linear-gradient(135deg,#0b1c2d,#0d2338);border:1px solid rgba(103,232,249,0.28);text-align:center;box-shadow:inset 0 1px 0 rgba(255,255,255,0.04);">
                      <p style="margin:0 0 10px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7dd3fc;font-weight:700;">Verification code</p>
                      <div style="font-size:34px;font-weight:800;letter-spacing:0.28em;color:#f8fafc;">${code}</div>
                    </div>
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#cbd5e1;">This code expires after 10 minutes. If you did not request this subscription, you can safely ignore this email.</p>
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
}
