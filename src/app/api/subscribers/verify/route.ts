import { NextResponse } from "next/server";
import { checkRateLimit, isValidEmail, normalizeEmail, upsertResendContact, verifyPendingCode } from "@/lib/subscribers";

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}));
        const email = typeof body.email === "string" ? body.email : "";
        const code = typeof body.code === "string" ? body.code : "";
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
        }

        if (!/^\d{6}$/.test(code.trim())) {
            return NextResponse.json({ error: "Please enter the 6-digit verification code." }, { status: 400 });
        }

        const requestKey = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
        const [rateResult, emailRate] = await Promise.all([
            checkRateLimit(`verify:ip:${requestKey}`, 50, 10 * 60 * 1000),
            checkRateLimit(`verify:email:${normalizedEmail}`, 10, 10 * 60 * 1000),
        ]);

        if (!rateResult.ok || !emailRate.ok) {
            return NextResponse.json(
                { error: `Please wait ${rateResult.retryAfterSeconds} seconds before trying again.` },
                { status: 429 }
            );
        }

        const verificationResult = await verifyPendingCode(normalizedEmail, code.trim());

        if (!verificationResult.valid) {
            return NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 });
        }

        try {
            await upsertResendContact(normalizedEmail);
        } catch (error) {
            console.error("Could not save verified journal subscription.", error);
            return NextResponse.json({ error: "Could not confirm your subscription. Please request a new code and try again." }, { status: 500 });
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
