'use client';

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type JournalSubscriberProps = {
    buttonText?: string;
};

export default function JournalSubscriber({ buttonText = 'Subscribe to new articles' }: JournalSubscriberProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [replacementEmail, setReplacementEmail] = useState('');
    const [code, setCode] = useState('');
    const [replacementCode, setReplacementCode] = useState('');
    const [maskedEmail, setMaskedEmail] = useState('');
    const [maskedReplacementEmail, setMaskedReplacementEmail] = useState('');
    const [existingEmail, setExistingEmail] = useState('');
    const [verificationAction, setVerificationAction] = useState<'subscribe' | 'remove' | 'replace'>('subscribe');
    const [step, setStep] = useState<'form' | 'already-subscribed' | 'replace' | 'verify' | 'success'>('form');
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [formNotice, setFormNotice] = useState('');

    const submitLabel = useMemo(() => (EMAIL_REGEX.test(email.trim()) ? 'Send confirmation email' : 'Subscribe'), [email]);
    const canSubmit = useMemo(() => EMAIL_REGEX.test(email.trim()) && !isBusy, [email, isBusy]);

    const closeModal = () => {
        setIsOpen(false);
        setEmail('');
        setReplacementEmail('');
        setCode('');
        setReplacementCode('');
        setMaskedEmail('');
        setMaskedReplacementEmail('');
        setExistingEmail('');
        setError('');
        setFormNotice('');
        setSuccessMessage('');
        setVerificationAction('subscribe');
        setStep('form');
    };

    const submitEmail = async (mode: 'subscribe' | 'resend' | 'remove' | 'replace') => {
        const trimmedEmail = email.trim();

        if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
            setError('Please enter a valid email address.');
            return;
        }
        if (mode === 'replace' && (!EMAIL_REGEX.test(replacementEmail.trim()) || replacementEmail.trim().toLowerCase() === trimmedEmail.toLowerCase())) {
            setError('Enter a different, valid replacement email address.');
            return;
        }

        setIsBusy(true);
        setError('');

        try {
            const response = await fetch('/api/subscribers/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: trimmedEmail,
                    mode,
                    source: 'journal',
                    ...(mode === 'replace' ? { replacementEmail: replacementEmail.trim() } : {}),
                }),
            });

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(body?.error || 'Unable to send your verification email right now.');
            }

            if (body.alreadySubscribed) {
                setExistingEmail(body.email || trimmedEmail);
                setStep('already-subscribed');
                return;
            }

            setMaskedEmail(body.maskedEmail || trimmedEmail.replace(/(.{2}).*@/, '$1***@'));
            setMaskedReplacementEmail(body.maskedReplacementEmail || '');
            setVerificationAction(body.action === 'remove' || body.action === 'replace' ? body.action : 'subscribe');
            setCode('');
            setReplacementCode('');
            setStep('verify');
        } catch (caughtError: unknown) {
            setError(caughtError instanceof Error ? caughtError.message : 'Subscription request failed.');
        } finally {
            setIsBusy(false);
        }
    };

    const verifyCode = async () => {
        const trimmedEmail = email.trim();
        const trimmedCode = code.trim();

        if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
            setError('Please enter a valid email address.');
            setStep('form');
            return;
        }

        if (!trimmedCode || trimmedCode.length !== 6) {
            setError('Please enter your 6-digit verification code.');
            return;
        }
        if (verificationAction === 'replace' && (!replacementCode.trim() || replacementCode.trim().length !== 6)) {
            setError('Please enter both 6-digit verification codes.');
            return;
        }

        setIsBusy(true);
        setError('');

        try {
            const response = await fetch('/api/subscribers/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: trimmedEmail,
                    code: trimmedCode,
                    action: verificationAction,
                    ...(verificationAction === 'replace' ? {
                        replacementEmail: replacementEmail.trim(),
                        replacementCode: replacementCode.trim(),
                    } : {}),
                }),
            });

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(body?.error || 'The verification code is invalid or has expired.');
            }

            setSuccessMessage(body.message || 'Your Lab Journal subscription is updated.');
            setStep('success');
            setCode('');
            setReplacementCode('');
        } catch (caughtError: unknown) {
            setError(caughtError instanceof Error ? caughtError.message : 'Verification failed.');
        } finally {
            setIsBusy(false);
        }
    };

    const addSecondEmail = () => {
        setEmail('');
        setExistingEmail('');
        setFormNotice('Enter the second email address you would like to subscribe.');
        setError('');
        setStep('form');
    };

    const backToSubscriptionOptions = () => {
        setCode('');
        setReplacementCode('');
        setError('');
        setStep('already-subscribed');
    };

    return (
        <div className="flex items-center justify-end">
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-slate-900/20 bg-amber-300 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_12px_30px_rgba(15,23,42,0.12)] transition hover:-translate-y-0.5 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
                <span aria-hidden="true">✉</span>
                <span>{buttonText.trim() || 'Subscribe to new articles'}</span>
            </button>

            {isOpen ? createPortal(
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="journal-subscribe-title">
                    <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-5xl overflow-y-auto rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.25),_transparent_40%),linear-gradient(135deg,#f8fafc_0%,#e2e8f0_100%)] shadow-[0_30px_80px_rgba(15,23,42,0.35)]">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="absolute right-5 top-5 rounded-full border border-slate-900/15 bg-white/80 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white"
                            aria-label="Close subscribe form"
                        >
                            Close
                        </button>

                        <div className="grid min-h-[70vh] grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
                            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
                                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-600">The Lab Journal</p>
                                <h3 id="journal-subscribe-title" className="mt-3 text-4xl font-semibold text-slate-900 sm:text-5xl">Subscribe</h3>
                                <p className="mt-5 max-w-xl text-base leading-8 text-slate-700">
                                    Subscribe to The Lab Journal to get notified whenever I publish something new. No spam — just new articles, technical notes, and thoughtful updates.
                                </p>
                            </div>

                            <div className="flex items-center justify-center bg-slate-950/5 p-6 sm:p-8 lg:p-12">
                                {step === 'form' && (
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            void submitEmail('subscribe');
                                        }}
                                        className="w-full max-w-md space-y-4 rounded-[1.75rem] border border-slate-900/10 bg-white/90 p-5 shadow-[12px_12px_0_rgba(15,23,42,0.06)] backdrop-blur-sm"
                                    >
                                        {formNotice ? <p className="text-sm leading-6 text-slate-700">{formNotice}</p> : null}
                                        <div className="space-y-2">
                                            <label htmlFor="journal-subscriber-email" className="text-sm font-medium text-slate-800">Email address</label>
                                            <input
                                                id="journal-subscriber-email"
                                                type="email"
                                                inputMode="email"
                                                value={email}
                                                onChange={(event) => setEmail(event.target.value)}
                                                placeholder="you@example.com"
                                                className="w-full rounded-2xl border border-slate-900/15 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-0 placeholder:text-slate-400 focus:border-amber-400"
                                                autoComplete="email"
                                                aria-invalid={Boolean(error)}
                                            />
                                        </div>

                                        {error ? (
                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                                {error}
                                            </div>
                                        ) : null}

                                        <button
                                            type="submit"
                                            disabled={!canSubmit}
                                            className="inline-flex w-full items-center justify-center rounded-full border border-slate-900/15 bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-600"
                                        >
                                            {isBusy ? 'Sending…' : submitLabel}
                                        </button>
                                    </form>
                                )}

                                {step === 'already-subscribed' && (
                                    <div className="w-full max-w-md space-y-4 rounded-[1.75rem] border border-slate-900/10 bg-white/90 p-5 shadow-[12px_12px_0_rgba(15,23,42,0.06)] backdrop-blur-sm">
                                        <p className="text-lg font-semibold leading-7 text-slate-900">
                                            You have already subscribed with <span className="break-all text-amber-800">{existingEmail}</span>
                                        </p>
                                        <p className="text-sm leading-7 text-slate-700">
                                            Would you like to add a second email, remove this email, or replace this existing email?
                                        </p>
                                        {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
                                        <div className="grid gap-3">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={addSecondEmail}
                                                className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-900/15 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Add a second email
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => void submitEmail('remove')}
                                                className="inline-flex min-h-11 items-center justify-center rounded-full border border-rose-300 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {isBusy ? 'Sending confirmation…' : 'Remove this email'}
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => {
                                                    setReplacementEmail('');
                                                    setError('');
                                                    setStep('replace');
                                                }}
                                                className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Replace this existing email
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {step === 'replace' && (
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            void submitEmail('replace');
                                        }}
                                        className="w-full max-w-md space-y-4 rounded-[1.75rem] border border-slate-900/10 bg-white/90 p-5 shadow-[12px_12px_0_rgba(15,23,42,0.06)] backdrop-blur-sm"
                                    >
                                        <p className="text-sm leading-7 text-slate-700">
                                            Enter the new address. We&apos;ll send confirmation codes to both <span className="font-medium text-slate-900">{existingEmail}</span> and the new address before changing anything.
                                        </p>
                                        <div className="space-y-2">
                                            <label htmlFor="journal-replacement-email" className="text-sm font-medium text-slate-800">New email address</label>
                                            <input
                                                id="journal-replacement-email"
                                                type="email"
                                                inputMode="email"
                                                value={replacementEmail}
                                                onChange={(event) => setReplacementEmail(event.target.value)}
                                                placeholder="new-address@example.com"
                                                className="w-full rounded-2xl border border-slate-900/15 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-amber-400"
                                                autoComplete="email"
                                                aria-invalid={Boolean(error)}
                                            />
                                        </div>
                                        {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
                                        <button
                                            type="submit"
                                            disabled={!EMAIL_REGEX.test(replacementEmail.trim()) || isBusy}
                                            className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isBusy ? 'Sending codes…' : 'Send both verification codes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={backToSubscriptionOptions}
                                            className="w-full text-sm text-slate-600 transition hover:text-slate-950"
                                        >
                                            Back to subscription options
                                        </button>
                                    </form>
                                )}

                                {step === 'verify' && (
                                    <div className="w-full max-w-md space-y-4 rounded-[1.75rem] border border-slate-900/10 bg-white/90 p-5 shadow-[12px_12px_0_rgba(15,23,42,0.06)] backdrop-blur-sm">
                                        <p className="text-lg font-semibold text-slate-900">
                                            {verificationAction === 'remove' ? 'Confirm email removal' : verificationAction === 'replace' ? 'Confirm your email change' : 'Check your inbox 📬'}
                                        </p>
                                        <p className="text-sm leading-7 text-slate-700">
                                            {verificationAction === 'remove'
                                                ? <>Enter the code sent to <span className="font-medium text-slate-900">{maskedEmail}</span> to remove this address from Lab Journal notifications.</>
                                                : verificationAction === 'replace'
                                                    ? <>Enter the code sent to <span className="font-medium text-slate-900">{maskedEmail}</span>, then the code sent to <span className="font-medium text-slate-900">{maskedReplacementEmail}</span>. Both addresses must be confirmed before the change is made.</>
                                                    : <>We sent a verification code to <span className="font-medium text-slate-900">{maskedEmail}</span>.</>}
                                        </p>

                                        <div className="space-y-2">
                                            <label htmlFor="journal-verification-code" className="text-sm font-medium text-slate-800">
                                                {verificationAction === 'replace' ? `Code for ${maskedEmail}` : 'Verification code'}
                                            </label>
                                            <input
                                                id="journal-verification-code"
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={code}
                                                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                                                placeholder="Enter 6-digit code"
                                                className="w-full rounded-2xl border border-slate-900/15 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-0 placeholder:text-slate-400 focus:border-amber-400"
                                            />
                                        </div>
                                        {verificationAction === 'replace' ? (
                                            <div className="space-y-2">
                                                <label htmlFor="journal-replacement-code" className="text-sm font-medium text-slate-800">Code for {maskedReplacementEmail}</label>
                                                <input
                                                    id="journal-replacement-code"
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={6}
                                                    value={replacementCode}
                                                    onChange={(event) => setReplacementCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                                                    placeholder="Enter 6-digit code"
                                                    className="w-full rounded-2xl border border-slate-900/15 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-amber-400"
                                                />
                                            </div>
                                        ) : null}

                                        {error ? (
                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                                {error}
                                            </div>
                                        ) : null}

                                        <div className="flex flex-col gap-3 sm:flex-row">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => void verifyCode()}
                                                className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {isBusy ? 'Verifying...' : verificationAction === 'subscribe' ? 'Verify subscription' : verificationAction === 'remove' ? 'Confirm removal' : 'Confirm email change'}
                                            </button>
                                        </div>

                                        <div className="flex flex-col justify-center gap-3 text-sm sm:flex-row">
                                            <button
                                                type="button"
                                                onClick={() => void submitEmail(verificationAction === 'remove' ? 'remove' : verificationAction === 'replace' ? 'replace' : 'resend')}
                                                disabled={isBusy}
                                                className="text-slate-700 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {verificationAction === 'replace' ? 'Resend both codes' : 'Resend code'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (verificationAction === 'remove') {
                                                        backToSubscriptionOptions();
                                                    } else if (verificationAction === 'replace') {
                                                        setStep('replace');
                                                        setCode('');
                                                        setReplacementCode('');
                                                        setError('');
                                                    } else {
                                                        setStep('form');
                                                        setCode('');
                                                        setMaskedEmail('');
                                                        setError('');
                                                    }
                                                }}
                                                className="text-slate-600 transition hover:text-slate-950"
                                            >
                                                {verificationAction === 'remove' || verificationAction === 'replace' ? 'Back' : 'Change email'}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {step === 'success' && (
                                    <div className="w-full max-w-md rounded-[1.75rem] border border-emerald-200 bg-emerald-50 p-5 text-center shadow-[12px_12px_0_rgba(15,23,42,0.06)]">
                                        <p className="text-2xl font-semibold text-slate-900">
                                            {verificationAction === 'remove' ? 'Subscription removed' : verificationAction === 'replace' ? 'Email updated' : 'You’re subscribed! 🎉'}
                                        </p>
                                        <p className="mt-4 text-sm leading-7 text-slate-700">
                                            {successMessage}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="mt-5 inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                                        >
                                            Close
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            ) : null}
        </div>
    );
}
