"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type RefObject } from "react";
import { readingGuidePreferenceKey } from "@/hooks/useJournalReadingList";

export default function JournalReadingGuide({ dialogRef, onViewSaved }: { dialogRef: RefObject<HTMLDialogElement | null>; onViewSaved?: () => void }) {
    const [dontShow, setDontShow] = useState(false);
    const [error, setError] = useState("");

    const updatePreference = (checked: boolean) => {
        try {
            if (checked) {
                window.localStorage.setItem(readingGuidePreferenceKey, "true");
            } else {
                window.localStorage.removeItem(readingGuidePreferenceKey);
            }
            setDontShow(checked);
            setError("");
        } catch {
            setError("Could not update this preference. Check your browser's storage settings.");
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reading-guide-title"
            onClose={() => { setDontShow(false); setError(""); }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    dialogRef.current?.close();
                }
            }}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-[2rem] border border-slate-900/15 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 sm:p-8"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Article saved</p>
                    <h2 id="reading-guide-title" className="mt-2 text-2xl font-semibold">Find your saved articles</h2>
                </div>
                <button autoFocus type="button" onClick={() => dialogRef.current?.close()} aria-label="Close saved articles guide" className="rounded-full border border-slate-900/15 px-3 py-1 text-xl leading-none hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">×</button>
            </div>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                <li className="rounded-2xl border border-slate-900/10 bg-slate-50 p-4">
                    <p className="text-sm font-semibold">1. Open the Lab Journal and select See All Articles.</p>
                    <Image src="/images/journal-guide-open-library.png" alt="The See All Articles button on the Lab Journal home page" width={273} height={78} className="mt-4 h-auto max-w-full" />
                </li>
                <li className="rounded-2xl border border-slate-900/10 bg-slate-50 p-4">
                    <p className="text-sm font-semibold">2. Check Show my saved articles to see only your saved articles.</p>
                    <Image src="/images/journal-guide-saved-filter.png" alt="The Show my saved articles checkbox selected in the library" width={420} height={50} className="mt-4 h-auto max-w-full rounded-lg border border-slate-900/10" />
                </li>
            </ol>
            <p className="mt-5 text-sm leading-6 text-slate-700">Your list is stored in this browser on this device. Other active filters can narrow the results.</p>
            <label className="mt-5 flex items-center gap-3 text-sm font-semibold">
                <input type="checkbox" checked={dontShow} onChange={(event) => updatePreference(event.target.checked)} className="h-4 w-4 accent-amber-600" />
                Don&apos;t show this again
            </label>
            {error ? <p role="alert" className="mt-2 text-sm font-semibold text-red-800">{error}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-full border border-slate-900/15 bg-amber-300 px-5 py-2.5 text-sm font-semibold hover:bg-amber-200">Got it</button>
                <Link href="/lab-journal/articles?saved=1" onClick={() => { onViewSaved?.(); dialogRef.current?.close(); }} className="rounded-full border border-slate-900/15 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-amber-100">View saved articles</Link>
            </div>
        </dialog>
    );
}
