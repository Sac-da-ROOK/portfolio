"use client";

import { useRef, useState, useSyncExternalStore } from "react";

const storageKey = "portfolio:journal-reading-list:v1";
const changeEvent = "portfolio:journal-reading-list-change";
const unavailable = Symbol("reading list unavailable");
export const readingGuidePreferenceKey = "portfolio:journal-reading-guide:hidden";

export function parseReadingList(raw: string | null): string[] {
    if (raw === null) return [];
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || !("version" in data) || data.version !== 1 || !("slugs" in data) || !Array.isArray(data.slugs) || !data.slugs.every((slug: unknown) => typeof slug === "string" && slug.length > 0)) {
        throw new Error("Unrecognized reading list data.");
    }
    return Array.from(new Set(data.slugs));
}

function getSnapshot() {
    try {
        return window.localStorage.getItem(storageKey);
    } catch {
        return unavailable;
    }
}

function subscribe(callback: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey || event.key === null) callback();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(changeEvent, callback);
    return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(changeEvent, callback);
    };
}

export function useJournalReadingList() {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
    const [writeError, setWriteError] = useState("");
    const guideRef = useRef<HTMLDialogElement>(null);
    let slugs: string[] = [];
    let readError = "";
    if (snapshot === unavailable) {
        readError = "Reading list is unavailable. Check your browser's storage settings.";
    } else {
        try {
            slugs = parseReadingList(snapshot);
        } catch {
            readError = "Reading list data could not be read. It has not been overwritten.";
        }
    }

    const toggleSaved = (slug: string) => {
        let added: boolean;
        try {
            const current = parseReadingList(window.localStorage.getItem(storageKey));
            added = !current.includes(slug);
            const updated = added ? [...current, slug] : current.filter((item) => item !== slug);
            window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, slugs: updated }));
            setWriteError("");
            window.dispatchEvent(new Event(changeEvent));
        } catch {
            setWriteError("Could not update your reading list. Check your browser's storage settings or saved list data.");
            return;
        }

        if (added) {
            let showGuide = true;
            try {
                showGuide = window.localStorage.getItem(readingGuidePreferenceKey) !== "true";
            } catch {
                setWriteError("Article saved, but your guide preference could not be read.");
            }
            if (showGuide) guideRef.current?.showModal();
        }
    };

    return { slugs, error: readError || writeError, available: !readError, toggleSaved, guideRef };
}
