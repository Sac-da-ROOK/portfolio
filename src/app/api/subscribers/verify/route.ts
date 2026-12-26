import { NextResponse } from "next/server";
import { checkRateLimit, isValidEmail, normalizeEmail, removeResendContactFromJournal, upsertResendContact, verifyPendingCodes, type VerificationPurpose } from "@/lib/subscribers";

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}));
        const email = typeof body.email === "string" ? body.email : "";
        const code = typeof body.code === "string" ? body.code : "";
        const normalizedEmail = normalizeEmail(email);
        const action = body.action === "remove" || body.action === "replace"
            ? body.action
            : body.action === undefined || body.action === "subscribe"
                ? "subscribe"
                : null;
        const replacementEmail = typeof body.replacementEmail === "string" ? normalizeEmail(body.replacementEmail) : "";
        const replacementCode = typeof body.replacementCode === "string" ? body.replacementCode.trim() : "";

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        if (!/^\d{6}$/.test(code.trim())) {
            return NextResponse.json({ error: "Please enter the 6-digit verification code." }, { status: 400 });
        }
        if (!action) {
            return NextResponse.json({ error: "Please choose a valid subscription action." }, { status: 400 });
        }
        if (action === "replace" && (
            !isValidEmail(replacementEmail)
            || replacementEmail === normalizedEmail
            || !/^\d{6}$/.test(replacementCode)
        )) {
            return NextResponse.json({ error: "Enter the replacement email and both 6-digit verification codes." }, { status: 400 });
        }

        const requestKey = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
        const rateLimits = await Promise.all([
            checkRateLimit(`verify:ip:${requestKey}`, 50, 10 * 60 * 1000),
            checkRateLimit(`verify:email:${normalizedEmail}`, 10, 10 * 60 * 1000),
            ...(action === "replace" ? [checkRateLimit(`verify:email:${replacementEmail}`, 10, 10 * 60 * 1000)] : []),
        ]);

        if (rateLimits.some((result) => !result.ok)) {
            return NextResponse.json(
                { error: `Please wait ${rateLimits.find((result) => !result.ok)?.retryAfterSeconds ?? 60} seconds before trying again.` },
                { status: 429 }
            );
        }

        const verificationCodes: { email: string; code: string; purpose: VerificationPurpose }[] = action === "remove"
            ? [{ email: normalizedEmail, code: code.trim(), purpose: "unsubscribe" }]
            : action === "replace"
                ? [
                    { email: normalizedEmail, code: code.trim(), purpose: "replace-current" },
                    { email: replacementEmail, code: replacementCode, purpose: "replace-new" },
                ]
                : [{ email: normalizedEmail, code: code.trim(), purpose: "subscribe" }];
        const verificationResult = await verifyPendingCodes(verificationCodes);
        if (!verificationResult.valid) {
            return NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 });
        }

        try {
            if (action === "remove") {
                await removeResendContactFromJournal(normalizedEmail);
            } else if (action === "replace") {
                await upsertResendContact(replacementEmail);
                await removeResendContactFromJournal(normalizedEmail);
            } else {
                await upsertResendContact(normalizedEmail);
            }
        } catch (error) {
            console.error("Could not apply verified journal subscription change.", error);
            return NextResponse.json({ error: "Could not complete the subscription change. Please request new verification codes and try again." }, { status: 500 });
        }

        if (action === "remove") {
            return NextResponse.json({ ok: true, removed: true, message: "This email has been removed from Lab Journal notifications." }, { status: 200 });
        }
        if (action === "replace") {
            return NextResponse.json({ ok: true, replaced: true, message: "Your Lab Journal email address has been updated." }, { status: 200 });
        }

        return NextResponse.json({
            ok: true,
            subscribed: true,
            message: "You’re subscribed! You’ll hear from me when I publish new Lab Journal articles.",
        }, { status: 200 });
    } catch (error) {
        console.error("Journal subscription verification failed.", error);
        return NextResponse.json({ error: "Unable to verify your subscription right now." }, { status: 500 });
    }
}
