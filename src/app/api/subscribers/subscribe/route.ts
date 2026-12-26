import { NextResponse } from "next/server";
import { assertSubscriptionConfigured, checkRateLimit, generateVerificationCode, isResendContactSubscribed, isValidEmail, maskEmail, normalizeEmail, sendVerificationEmail, storePendingVerification, type VerificationPurpose } from "@/lib/subscribers";

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}));
        const email = typeof body.email === "string" ? body.email : "";
        const normalizedEmail = normalizeEmail(email);
        const mode = body.mode === "resend" || body.mode === "remove" || body.mode === "replace"
            ? body.mode
            : body.mode === undefined || body.mode === "subscribe"
                ? "subscribe"
                : null;
        const source = body.source === "journal" ? "journal" : "portfolio";
        const replacementEmail = typeof body.replacementEmail === "string" ? normalizeEmail(body.replacementEmail) : "";

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        if (!mode) {
            return NextResponse.json({ error: "Please choose a valid subscription action." }, { status: 400 });
        }
        if ((mode === "remove" || mode === "replace") && source !== "journal") {
            return NextResponse.json({ error: "Please choose a valid subscription action." }, { status: 400 });
        }
        if (mode === "replace" && (!isValidEmail(replacementEmail) || replacementEmail === normalizedEmail)) {
            return NextResponse.json({ error: "Enter a different, valid replacement email address." }, { status: 400 });
        }

        assertSubscriptionConfigured();
        const requestKey = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
        const rateLimits = await Promise.all([
            checkRateLimit(`subscribe:ip:${requestKey}`, 20, 10 * 60 * 1000),
            checkRateLimit(`subscribe:email:${normalizedEmail}`, 3, 10 * 60 * 1000),
            ...(mode === "replace" ? [checkRateLimit(`subscribe:email:${replacementEmail}`, 3, 10 * 60 * 1000)] : []),
        ]);

        if (rateLimits.some((result) => !result.ok)) {
            return NextResponse.json(
                { error: `Please wait ${rateLimits.find((result) => !result.ok)?.retryAfterSeconds ?? 60} seconds before requesting another verification code.` },
                { status: 429 }
            );
        }

        if (mode === "subscribe" && source === "journal") {
            try {
                if (await isResendContactSubscribed(normalizedEmail)) {
                    return NextResponse.json({ alreadySubscribed: true, email: normalizedEmail }, { status: 200 });
                }
            } catch (error) {
                console.error("Could not check for an existing journal subscription.", error);
                return NextResponse.json({ error: "Unable to check your existing subscription right now." }, { status: 500 });
            }
        }

        const verificationRequests: { email: string; purpose: VerificationPurpose }[] = mode === "remove"
            ? [{ email: normalizedEmail, purpose: "unsubscribe" }]
            : mode === "replace"
                ? [
                    { email: normalizedEmail, purpose: "replace-current" },
                    { email: replacementEmail, purpose: "replace-new" },
                ]
                : [{ email: normalizedEmail, purpose: "subscribe" }];
        const pendingCodes = verificationRequests.map((item) => ({ ...item, code: generateVerificationCode() }));

        for (const { email: targetEmail, code, purpose } of pendingCodes) {
            await storePendingVerification(targetEmail, code, purpose);
        }
        try {
            for (const { email: targetEmail, code, purpose } of pendingCodes) {
                await sendVerificationEmail(targetEmail, code, purpose);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unable to send your verification email right now.";
            return NextResponse.json({ error: message }, { status: 500 });
        }

        return NextResponse.json({
            ok: true,
            maskedEmail: maskEmail(normalizedEmail),
            ...(mode === "replace" ? { maskedReplacementEmail: maskEmail(replacementEmail) } : {}),
            action: mode === "resend" ? "subscribe" : mode,
            requiresVerification: true,
            message: "Check your inbox for a verification code.",
        }, { status: 200 });
    } catch (error) {
        console.error("Journal subscription request failed.", error);
        return NextResponse.json({ error: "Unable to subscribe right now." }, { status: 500 });
    }
}
