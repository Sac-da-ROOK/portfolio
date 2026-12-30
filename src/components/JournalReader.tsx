"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import JournalArticleInteractions from "@/components/JournalArticleInteractions";
import JournalComments from "@/components/JournalComments";
import JournalReadingGuide from "@/components/JournalReadingGuide";
import JournalQuiz from "@/components/JournalQuiz";
import { journalQuizzes } from "@/lib/journal-learning";
import { formatJournalMeta, isNewJournalEntry, renderJournalMarkdown, type JournalEntry } from "@/lib/journal";
import { createEntryHref, getArticleReadingProgress } from "@/lib/journal-reader";
import { toLibraryItem } from "@/lib/journal-library";
import { HOME_SCROLL_RESTORE_KEY } from "@/lib/home-scroll";
import { useJournalReadingList } from "@/hooks/useJournalReadingList";

type JournalReaderProps = {
    entries: JournalEntry[];
    entryTitle: string;
};

export default function JournalReader({ entries, entryTitle }: JournalReaderProps) {
    const bodyRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [readingProgress, setReadingProgress] = useState(0);
    const [sectionLinkStatus, setSectionLinkStatus] = useState("");
    const { slugs: savedSlugs, error: savedError, available: savedAvailable, toggleSaved, guideRef } = useJournalReadingList();
    const entry = entries.find((item) => item.title === entryTitle || item.slug === entryTitle) ?? entries[0];

    useEffect(() => {
        const body = bodyRef.current;
        const articleContent = contentRef.current;
        if (!body || !articleContent) return;

        body.scrollTop = 0;
        const updateProgress = () => setReadingProgress(getArticleReadingProgress(body.scrollTop, body.scrollHeight, body.clientHeight));
        const observer = new ResizeObserver(updateProgress);
        observer.observe(body);
        observer.observe(articleContent);
        body.addEventListener("scroll", updateProgress, { passive: true });

        return () => {
            observer.disconnect();
            body.removeEventListener("scroll", updateProgress);
        };
    }, [entry?.slug]);

    useEffect(() => {
        const followSectionLink = () => {
            const id = window.location.hash.slice(1);
            if (!/^journal-section-\d+$/.test(id)) return;
            const body = bodyRef.current;
            const heading = body?.querySelector<HTMLElement>(`#${id}`);
            if (!body || !heading) return;
            body.scrollTop += heading.getBoundingClientRect().top - body.getBoundingClientRect().top - 16;
            body.scrollIntoView({ block: "center" });
            heading.focus({ preventScroll: true });
        };
        const frame = window.requestAnimationFrame(followSectionLink);
        window.addEventListener("hashchange", followSectionLink);
        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("hashchange", followSectionLink);
        };
    }, [entry?.slug]);

    if (!entry) {
        return null;
    }

    const index = entries.findIndex((item) => item.title === entry.title || item.slug === entry.slug);
    const prevEntry = index > 0 ? entries[index - 1] : null;
    const nextEntry = index >= 0 && index < entries.length - 1 ? entries[index + 1] : null;
    const { html: content, headings } = renderJournalMarkdown(entry.content ?? entry.description);
    const libraryItem = toLibraryItem(entry);
    const articleDateTime = formatJournalMeta(entry.date, entry.time, entry.content ?? entry.description);
    const isNew = isNewJournalEntry(entry.date, entry.time);

    const scrollBody = (direction: "up" | "down") => {
        bodyRef.current?.scrollBy({ top: direction === "up" ? -260 : 260, behavior: "smooth" });
    };

    const jumpToSection = (id: string) => {
        const body = bodyRef.current;
        const heading = body?.querySelector<HTMLElement>(`#${id}`);
        if (!body || !heading) return;
        const top = body.scrollTop + heading.getBoundingClientRect().top - body.getBoundingClientRect().top - 16;
        body.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        heading.focus({ preventScroll: true });
    };

    const copySectionLink = async (id: string) => {
        const url = new URL(window.location.href);
        url.hash = id;
        try {
            await navigator.clipboard.writeText(url.href);
            setSectionLinkStatus("Section link copied.");
        } catch {
            setSectionLinkStatus(`Copy this section link: ${url.href}`);
        }
    };

    return (
        <div className="mx-auto flex max-w-7xl flex-col px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pt-28">
            <JournalReadingGuide dialogRef={guideRef} />
            <div className="sticky top-4 z-20 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-900/15 bg-white/85 px-4 py-3 shadow-[6px_6px_0_rgba(15,23,42,0.08)] backdrop-blur">
                <div className="flex flex-wrap items-center gap-2">
                    <Link href="/lab-journal" className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-amber-100 px-4 py-2 text-sm font-semibold text-slate-900 hover:-translate-y-0.5">
                        <span aria-hidden="true">←</span>
                        Return to Lab Journal
                    </Link>
                    <Link
                        href="/"
                        scroll={false}
                        onNavigate={() => window.sessionStorage.setItem(HOME_SCROLL_RESTORE_KEY, "true")}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-amber-100 px-4 py-2 text-sm font-semibold text-slate-900 hover:-translate-y-0.5"
                    >
                        Return to home
                    </Link>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        href={prevEntry ? createEntryHref(prevEntry.title) : "/lab-journal"}
                        aria-label="Previous article"
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/15 text-lg font-semibold ${prevEntry ? "bg-white text-slate-900" : "bg-slate-100 text-slate-400"}`}
                    >
                        ←
                    </Link>
                    <Link
                        href={nextEntry ? createEntryHref(nextEntry.title) : "/lab-journal"}
                        aria-label="Next article"
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/15 text-lg font-semibold ${nextEntry ? "bg-white text-slate-900" : "bg-slate-100 text-slate-400"}`}
                    >
                        →
                    </Link>
                </div>
            </div>

            <div className="rounded-[2rem] border border-slate-900/15 bg-white/90 p-6 shadow-[12px_12px_0_rgba(15,23,42,0.08)] sm:p-8 lg:p-10">
                <div className="flex flex-col gap-8 lg:flex-row">
                    <article className="flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-full border border-slate-900/15 bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-800">
                                {entry.category}
                            </span>
                            <span className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{entry.format}</span>
                            {isNew ? (
                                <span className="rounded-full border border-emerald-500/30 bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-700">
                                    New
                                </span>
                            ) : null}
                        </div>

                        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.02em] text-slate-900 sm:text-4xl">
                            {entry.title}
                        </h1>
                        <p className="mt-3 text-sm font-semibold text-slate-700">{libraryItem.subject} · {libraryItem.articleType} · {libraryItem.collection}</p>

                        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
                            {entry.description}
                        </p>

                        <div className="mt-5">
                            <button type="button" onClick={() => toggleSaved(entry.slug)} disabled={!savedAvailable} className="rounded-full border border-slate-900/15 bg-amber-100 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-50">
                                {savedSlugs.includes(entry.slug) ? "Remove from reading list" : "Save to reading list"}
                            </button>
                            <Link href="/lab-journal/articles?saved=1" className="ml-3 inline-block text-sm font-semibold text-blue-800 underline underline-offset-4">View reading list</Link>
                            <p className="mt-2 text-xs text-slate-600">Saved in this browser on this device.</p>
                            {savedError ? <p role="alert" className="mt-2 text-sm font-semibold text-red-800">{savedError}</p> : null}
                        </div>

                        {articleDateTime ? (
                            <div className="mt-5">
                                <p className="text-base font-semibold text-slate-800">{articleDateTime}</p>
                                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-500">All dates and times are in CT</p>
                            </div>
                        ) : null}

                        <div className="mt-6 flex flex-wrap gap-2">
                            {entry.notes.map((note) => (
                                <span key={note} className="rounded-full border border-slate-900/15 bg-slate-50 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-700">
                                    {note}
                                </span>
                            ))}
                        </div>

                        {headings.length > 0 ? (
                            <nav aria-label="Article table of contents" className="mt-8 rounded-[1.5rem] border border-amber-300/50 bg-amber-50/80 p-5 sm:p-6">
                                <details open>
                                    <summary className="cursor-pointer font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">Table of contents</summary>
                                    <ol className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-2">
                                        {headings.map((heading) => (
                                            <li key={heading.id} className={`flex items-baseline gap-3 ${heading.level === 3 ? "pl-4" : ""}`}>
                                                <button type="button" onClick={() => jumpToSection(heading.id)} className="text-left text-sm leading-6 text-blue-800 underline decoration-blue-800/40 underline-offset-4 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
                                                    {heading.title}
                                                </button>
                                                <button type="button" onClick={() => copySectionLink(heading.id)} aria-label={`Copy link to ${heading.title}`} className="shrink-0 text-xs font-semibold text-slate-700 underline hover:text-blue-800">Copy link</button>
                                            </li>
                                        ))}
                                    </ol>
                                    <p role="status" className="mt-3 break-all text-sm text-slate-700">{sectionLinkStatus}</p>
                                </details>
                            </nav>
                        ) : null}

                        <div className="mt-8">
                            <div className="mb-3">
                                <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-700">
                                    <span id="article-progress-label">Article reading progress</span>
                                    <span aria-hidden="true">{readingProgress}%</span>
                                </div>
                                <div role="progressbar" aria-labelledby="article-progress-label" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readingProgress} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                                    <div className="h-full rounded-full bg-amber-600" style={{ width: `${readingProgress}%` }} />
                                </div>
                            </div>
                            <div
                                ref={bodyRef}
                                role="region"
                                aria-label="Article content"
                                tabIndex={0}
                                className="journal-markdown max-h-[70vh] overflow-y-auto rounded-[1.5rem] border border-slate-900/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,250,215,0.92))] p-6 text-base leading-8 text-slate-800 shadow-inner focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                            >
                                <div ref={contentRef} dangerouslySetInnerHTML={{ __html: content }} />
                            </div>
                        </div>

                        {journalQuizzes[entry.slug] ? <JournalQuiz key={entry.slug} questions={journalQuizzes[entry.slug]} /> : null}

                        {entry.media && entry.media.length > 0 ? (
                            <div className="mt-8">
                                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-600">Media</p>
                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    {entry.media.map((media) => {
                                        const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(media);
                                        if (isVideo) {
                                            return (
                                                <div key={media} className="overflow-hidden rounded-[1.5rem] border border-slate-900/10 bg-slate-900/95 shadow-[8px_8px_0_rgba(15,23,42,0.08)]">
                                                    <video className="h-72 w-full object-cover" controls preload="metadata">
                                                        <source src={media} />
                                                    </video>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div key={media} className="overflow-hidden rounded-[1.5rem] border border-slate-900/10 bg-white shadow-[8px_8px_0_rgba(15,23,42,0.08)]">
                                                <Image src={media} alt={entry.title} width={1200} height={900} className="h-72 w-full object-cover" />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : null}

                        <div className="mt-8 flex flex-col gap-4 rounded-[1.75rem] border border-slate-900/10 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <Link
                                href={prevEntry ? createEntryHref(prevEntry.title) : "/lab-journal"}
                                className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${prevEntry ? "border-slate-900/15 bg-white text-slate-900" : "border-slate-200 bg-slate-100 text-slate-400"}`}
                            >
                                ← Previous article
                            </Link>
                            <Link
                                href={nextEntry ? createEntryHref(nextEntry.title) : "/lab-journal"}
                                className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${nextEntry ? "border-slate-900/15 bg-white text-slate-900" : "border-slate-200 bg-slate-100 text-slate-400"}`}
                            >
                                Next article →
                            </Link>
                        </div>

                        <JournalArticleInteractions articleId={entry.slug || entry.title} initialLikes={0} initialDislikes={0} />
                        <JournalComments articleId={entry.slug || entry.title} />
                    </article>

                    <aside className="flex w-full max-w-[5rem] flex-col items-center gap-3 self-start rounded-[1.75rem] border border-slate-900/15 bg-slate-50/90 p-3 lg:sticky lg:top-28">
                        <button type="button" onClick={() => scrollBody("up")} aria-label="Scroll up" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/15 bg-white text-xl text-slate-800 hover:bg-amber-100">
                            ↑
                        </button>
                        <button type="button" onClick={() => scrollBody("down")} aria-label="Scroll down" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/15 bg-white text-xl text-slate-800 hover:bg-amber-100">
                            ↓
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    );
}
