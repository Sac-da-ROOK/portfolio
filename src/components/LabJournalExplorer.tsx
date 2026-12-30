"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createEntryHref } from "@/lib/journal-reader";
import { formatJournalMeta, getReadingTime, isNewJournalEntry, renderMarkdownToHtml, type JournalEntry } from "@/lib/journal";
import { journalTopics } from "@/lib/journal-topics";
import { curatedIds, originalReports, toLibraryItem } from "@/lib/journal-library";
import { useJournalReadingList } from "@/hooks/useJournalReadingList";
import JournalReadingGuide from "@/components/JournalReadingGuide";

const articleToMarkdown = (entry: JournalEntry) => {
    const metadata = [
        `# ${entry.title}`,
        "",
        `Category: ${entry.category}`,
        `Date: ${entry.date ?? "Unknown date"}`,
        `Time: ${entry.time ?? "Unknown time"}`,
        `Format: ${entry.format}`,
        "",
        entry.description,
        "",
        entry.content ?? "",
    ].join("\n");

    return metadata.trim() + "\n";
};

const downloadMarkdown = (content: string, fileName: string) => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const downloadEntry = (entry: JournalEntry) => {
    downloadMarkdown(articleToMarkdown(entry), `${(entry.slug || entry.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`);
};

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const printEntries = (entries: JournalEntry[]) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        window.alert("The print window was blocked. Allow pop-ups and try again.");
        return;
    }
    printWindow.opener = null;

    const articles = entries
        .map((entry) => {
            const content = renderMarkdownToHtml(entry.content ?? entry.description);
            const articleMeta = formatJournalMeta(entry.date, entry.time, entry.content ?? entry.description);
            return `
              <article class="page-break">
                <div class="meta">${escapeHtml(entry.category)} • ${escapeHtml(articleMeta || "Lab Journal")}</div>
                <h1>${escapeHtml(entry.title)}</h1>
                <p class="description">${escapeHtml(entry.description)}</p>
                ${content}
              </article>
            `;
        })
        .join("");

    const html = `<!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <base href="${escapeHtml(window.location.origin)}/" />
        <title>Selected Lab Journal Articles</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; background: #ffffff; margin: 32px; line-height: 1.7; }
          .page-break { page-break-before: always; }
          .page-break:first-child { page-break-before: auto; }
          h1, h2, h3 { color: #111827; margin: 1.2em 0 0.6em; }
          p, li { color: #1f2937; }
          .meta { color: #475569; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 18px; }
          .description { color: #334155; font-size: 18px; margin-bottom: 18px; }
          blockquote { border-left: 4px solid #fbbf24; padding-left: 16px; color: #374151; }
          pre { background: #f8fafc; padding: 16px; white-space: pre-wrap; overflow-wrap: anywhere; }
          code { font-family: monospace; }
          img { max-width: 100%; height: auto; }
          table { border-collapse: collapse; max-width: 100%; }
          th, td { border: 1px solid #64748b; padding: 6px; text-align: left; overflow-wrap: anywhere; }
          a { color: #1d4ed8; overflow-wrap: anywhere; }
          @media print { a[href]::after { content: " (" attr(href) ")"; font-size: 0.85em; } }
          ul, ol { padding-left: 1.5rem; }
        </style>
      </head>
      <body>
        ${articles}
      </body>
    </html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    const images = Array.from(printWindow.document.images);
    const imagesReady = Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => {
        image.addEventListener("load", () => resolve(), { once: true });
        image.addEventListener("error", () => resolve(), { once: true });
    })));
    void Promise.race([imagesReady, new Promise<void>((resolve) => window.setTimeout(resolve, 3000))]).then(() => printWindow.print());
};

const shareEntry = async (entry: JournalEntry) => {
    const shareUrl = `${window.location.origin}${createEntryHref(entry.slug)}`;

    if (navigator.share) {
        try {
            await navigator.share({
                title: entry.title,
                text: entry.description,
                url: shareUrl,
            });
            return "Share dialog opened.";
        } catch (error) {
            if (error instanceof Error && error.name === "AbortError") return "Sharing cancelled.";
        }
    }

    try {
        await navigator.clipboard.writeText(`${entry.title}\n${entry.description}\n${shareUrl}`);
        return "Article link copied to the clipboard.";
    } catch {
        window.prompt("Copy this article link:", shareUrl);
        return "Use the displayed link to share the article.";
    }
};

const shareSelectedEntries = async (entries: JournalEntry[]) => {
    const shareUrlList = entries
        .map((entry) => `${entry.title}: ${window.location.origin}${createEntryHref(entry.slug)}`)
        .join("\n");

    const files = entries.map((entry) => new File([articleToMarkdown(entry)], `${(entry.slug || entry.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`, { type: "text/markdown;charset=utf-8" }));

    if (navigator.canShare && navigator.canShare({ files })) {
        try {
            await navigator.share({
                title: `Selected Lab Journal Articles (${entries.length})`,
                text: "Selected articles from The Lab Journal",
                files,
            });
            return "Share dialog opened.";
        } catch (error) {
            if (error instanceof Error && error.name === "AbortError") return "Sharing cancelled.";
        }
    }

    try {
        await navigator.clipboard.writeText(shareUrlList);
        return "Article links copied to the clipboard.";
    } catch {
        window.prompt("Copy the selected article links:", shareUrlList);
        return "Use the displayed links to share the articles.";
    }
};

type LabJournalExplorerProps = {
    entries: JournalEntry[];
    featuredOnly?: boolean;
    initialTopic?: string;
    initialSavedOnly?: boolean;
};

export default function LabJournalExplorer({ entries, featuredOnly = false, initialTopic, initialSavedOnly = false }: LabJournalExplorerProps) {
    const [query, setQuery] = useState("");
    const [activeTopic, setActiveTopic] = useState(() => journalTopics.find((topic) => topic.id === initialTopic)?.id ?? "");
    const [subject, setSubject] = useState("All");
    const [articleType, setArticleType] = useState("All");
    const [collection, setCollection] = useState("All");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
    const [shareStatus, setShareStatus] = useState("");
    const [savedOnly, setSavedOnly] = useState(initialSavedOnly);
    const { slugs: savedSlugs, error: savedError, available: savedAvailable, toggleSaved, guideRef } = useJournalReadingList();

    const recentEntries = entries.slice(0, 3);

    const library = useMemo(() => [...originalReports, ...entries.map(toLibraryItem)], [entries]);
    const subjects = useMemo(() => Array.from(new Set(library.map((item) => item.subject))).sort(), [library]);
    const articleTypes = useMemo(() => Array.from(new Set(library.map((item) => item.articleType))).sort(), [library]);
    const curated = useMemo(() => curatedIds.flatMap((id) => {
        const item = library.find((candidate) => candidate.id === id);
        return item ? [item] : [];
    }), [library]);

    const filteredItems = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const topic = journalTopics.find((item) => item.id === activeTopic);
        return library.filter((item) => {
            if (topic && (!item.entry || !topic.slugs.has(item.entry.slug))) return false;
            if (subject !== "All" && item.subject !== subject) return false;
            if (articleType !== "All" && item.articleType !== articleType) return false;
            if (collection !== "All" && item.collection !== collection) return false;
            if (savedOnly && (!item.entry || !savedSlugs.includes(item.entry.slug))) return false;
            const searchText = [item.title, item.description, item.subject, item.articleType, item.collection, item.entry?.category, ...(item.entry?.notes ?? []), item.entry?.content].join(" ").toLowerCase();
            return searchText.includes(normalizedQuery);
        }).sort((a, b) => {
            if (sort === "subject") {
                const subjectOrder = a.subject.localeCompare(b.subject);
                if (subjectOrder) return subjectOrder;
            }
            const dateOrder = `${b.date ?? ""} ${b.time ?? ""}`.localeCompare(`${a.date ?? ""} ${a.time ?? ""}`);
            return (sort === "oldest" ? -dateOrder : dateOrder) || a.title.localeCompare(b.title);
        });
    }, [activeTopic, articleType, collection, library, query, savedOnly, savedSlugs, sort, subject]);
    const pageSize = 12;
    const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const visibleItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const selectedEntries = entries.filter((entry) => selectedSlugs.includes(entry.slug));

    const toggleEntrySelection = (slug: string) => {
        setSelectedSlugs((current) =>
            current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
        );
    };

    const selectMatchingEntries = () => {
        const slugs = filteredItems.flatMap((item) => item.entry ? [item.entry.slug] : []);
        setSelectedSlugs((current) => Array.from(new Set([...current, ...slugs])));
    };

    const clearSelection = () => setSelectedSlugs([]);

    const selectTopic = (topic: string) => {
        setActiveTopic(topic);
        setPage(1);
        const url = new URL(window.location.href);
        if (topic) {
            url.searchParams.set("topic", topic);
        } else {
            url.searchParams.delete("topic");
        }
        window.history.replaceState(null, "", url);
    };

    if (featuredOnly) {
        return (
            <>
                <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {recentEntries.map((entry) => {
                        const meta = formatJournalMeta(entry.date, entry.time, entry.content ?? entry.description);
                        const readingTime = getReadingTime(entry.content ?? entry.description);
                        const isNew = isNewJournalEntry(entry.date, entry.time);

                        return (
                            <article key={entry.slug} className="interactive-card glass-card group relative overflow-hidden rounded-[2rem] p-5 ui-transition hover:-translate-y-1 hover:border-cyan-400/30 sm:p-6">
                                <div className={`absolute inset-0 bg-gradient-to-br ${entry.accent} opacity-90`} aria-hidden="true" />
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="glass-chip rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-700">
                                            {entry.category}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {isNew ? (
                                                <span className="rounded-full border border-emerald-500/30 bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                                                    New
                                                </span>
                                            ) : null}
                                            <span className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{entry.format}</span>
                                        </div>
                                    </div>

                                    <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-slate-900">{entry.title}</h3>
                                    <p className="mt-4 text-sm leading-7 text-slate-700">{entry.description}</p>

                                    {meta ? (
                                        <div className="mt-4">
                                            <p className="text-sm font-medium text-slate-800">{meta}</p>
                                            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-500">{readingTime}</p>
                                        </div>
                                    ) : null}

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {entry.notes.map((note) => (
                                            <span key={note} className="glass-chip rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-700">
                                                {note}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="mt-6">
                                        <Link
                                            href={createEntryHref(entry.slug)}
                                            className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-amber-100"
                                        >
                                            Read Article
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-center">
                    <Link
                        href="/lab-journal/articles"
                        className="inline-flex items-center justify-center rounded-full border-2 border-slate-900/20 bg-amber-300 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-[0_14px_30px_rgba(251,191,36,0.18)] transition hover:-translate-y-0.5 hover:bg-amber-200"
                    >
                        See All Articles →
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <JournalReadingGuide dialogRef={guideRef} onViewSaved={() => { setSavedOnly(true); setPage(1); }} />
            <div id="article-library" className="mt-12">
                <div className="rounded-[2rem] border border-slate-900/10 bg-white/75 p-4 shadow-[8px_8px_0_rgba(15,23,42,0.04)] backdrop-blur-sm sm:p-6">
                    <div className="space-y-4">
                        <label className="block">
                            <span className="mb-1 block text-sm font-semibold text-slate-800">Search the library</span>
                            <input
                                value={query}
                                onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                                placeholder="Search articles, notes, and topics..."
                                className="w-full rounded-xl border border-slate-900/15 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:bg-white"
                            />
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <label className="text-sm font-semibold text-slate-800">Subject
                                <select value={subject} onChange={(event) => { setSubject(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                                    <option value="All">All subjects</option>
                                    {subjects.map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </label>
                            <label className="text-sm font-semibold text-slate-800">Article type
                                <select value={articleType} onChange={(event) => { setArticleType(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                                    <option value="All">All types</option>
                                    {articleTypes.map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </label>
                            <label className="text-sm font-semibold text-slate-800">Collection
                                <select value={collection} onChange={(event) => { setCollection(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                                    <option value="All">All collections</option>
                                    <option value="Original Work">Original Work</option>
                                    <option value="Learning Notes">Learning Notes</option>
                                </select>
                            </label>
                            <label className="text-sm font-semibold text-slate-800">Topic
                                <select value={activeTopic} onChange={(event) => selectTopic(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                                    <option value="">All topics</option>
                                    {journalTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
                                </select>
                            </label>
                            <label className="text-sm font-semibold text-slate-800">Sort by
                                <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                                    <option value="newest">Newest first</option>
                                    <option value="oldest">Oldest first</option>
                                    <option value="subject">Subject, then newest</option>
                                </select>
                            </label>
                        </div>
                        <label className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                            <input type="checkbox" checked={savedOnly} disabled={!savedAvailable} onChange={(event) => { setSavedOnly(event.target.checked); setPage(1); }} className="h-4 w-4 accent-amber-600" />
                            Show my saved articles ({entries.filter((entry) => savedSlugs.includes(entry.slug)).length})
                        </label>
                        <p className="text-sm text-slate-700">Your reading list is saved in this browser on this device. It is separate from article selection and may be cleared with browser data.</p>
                        {savedError ? <p role="alert" className="text-sm font-semibold text-red-800">{savedError}</p> : null}
                        <p className="text-sm leading-6 text-slate-700">Original Work links to completed project test reports. Learning Notes include explanations and proposed experiments, not necessarily completed investigations. Journal article selections persist across filters and pages; report links are not included in article exports.</p>
                        <p role="status" className="text-sm font-semibold text-slate-800">{filteredItems.length} matching {filteredItems.length === 1 ? "item" : "items"}</p>
                        <p role="status" className="text-sm text-slate-700">{shareStatus}</p>
                    </div>
                </div>

                {!query && subject === "All" && articleType === "All" && collection === "All" && !activeTopic && !savedOnly ? (
                    <section className="mt-8">
                        <h2 className="text-2xl font-semibold text-slate-900">Best Articles: curated starting points</h2>
                        <p className="mt-2 text-sm text-slate-700">A mix of documented testing and useful learning notes.</p>
                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            {curated.map((item) => (
                                <Link key={item.id} href={item.href} className="rounded-2xl border border-slate-900/15 bg-amber-50 p-4 transition hover:bg-amber-100">
                                    <p className="text-xs font-semibold text-amber-900">{item.collection} · {item.subject} · {item.articleType}</p>
                                    <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-700">{item.description}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : null}

                {selectedEntries.length > 0 ? (
                    <div className="mt-6 flex flex-col gap-3 rounded-[1.75rem] border border-slate-900/15 bg-white/80 p-4 shadow-[8px_8px_0_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-semibold text-slate-800">
                            {selectedEntries.length} article{selectedEntries.length === 1 ? "" : "s"} selected
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={selectMatchingEntries}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-50"
                            >
                                Select All Matching Articles
                            </button>
                            <button
                                type="button"
                                onClick={clearSelection}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-50"
                            >
                                Clear Selection
                            </button>
                            <button
                                type="button"
                                onClick={() => downloadEntries(selectedEntries)}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-amber-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-200"
                            >
                                Download Selected
                            </button>
                            <button
                                type="button"
                                onClick={() => printEntries(selectedEntries)}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-amber-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-200"
                            >
                                Print Selected
                            </button>
                            <button
                                type="button"
                                onClick={() => void shareSelectedEntries(selectedEntries).then(setShareStatus)}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-amber-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-200"
                            >
                                Share/Export Selected
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-6 flex flex-col gap-3 rounded-[1.75rem] border border-slate-900/10 bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-medium text-slate-700">No articles selected</p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={selectMatchingEntries}
                                disabled={!filteredItems.some((item) => item.entry)}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Select All Matching Articles
                            </button>
                            <button
                                type="button"
                                onClick={clearSelection}
                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-50"
                            >
                                Clear Selection
                            </button>
                        </div>
                    </div>
                )}

                {filteredItems.length === 0 ? (
                    <div className="mt-10 rounded-[2rem] border border-slate-900/10 bg-white/70 p-8 text-sm leading-7 text-slate-700">
                        {savedOnly ? "No saved articles match these filters. Save an article or adjust your filters." : "No matching journal articles yet."}
                    </div>
                ) : (
                    <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {visibleItems.map((item) => {
                            const entry = item.entry;
                            if (!entry) {
                                return (
                                    <article key={item.id} className="rounded-[2rem] border border-slate-900/15 bg-amber-50 p-6">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">{item.collection} · {item.subject} · {item.articleType}</p>
                                        <h3 className="mt-4 text-2xl font-semibold text-slate-900">{item.title}</h3>
                                        <p className="mt-4 text-sm leading-7 text-slate-700">{item.description}</p>
                                        <p className="mt-4 text-sm text-slate-700">Completed checks: {item.date}. Follow the report for the method, results and limitations.</p>
                                        <Link href={item.href} className="mt-6 inline-flex rounded-full border border-slate-900/15 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-100">Read test report →</Link>
                                    </article>
                                );
                            }
                            const meta = formatJournalMeta(entry.date, entry.time, entry.content ?? entry.description);
                            const readingTime = getReadingTime(entry.content ?? entry.description);
                            const isNew = isNewJournalEntry(entry.date, entry.time);
                            const isSelected = selectedSlugs.includes(entry.slug);

                            return (
                                <article key={entry.slug} className={`interactive-card glass-card group relative overflow-hidden rounded-[2rem] p-5 ui-transition hover:-translate-y-1 hover:border-cyan-400/30 sm:p-6 ${isSelected ? "border-2 border-amber-400 shadow-[0_0_0_3px_rgba(251,191,36,0.12)]" : "border border-slate-900/15"}`}>
                                    <div className={`absolute inset-0 bg-gradient-to-br ${entry.accent} opacity-90`} aria-hidden="true" />
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="glass-chip rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-700">
                                                {item.subject}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {isNew ? (
                                                    <span className="rounded-full border border-emerald-500/30 bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                                                        New
                                                    </span>
                                                ) : null}
                                                <span className="text-[11px] uppercase tracking-[0.12em] text-slate-600">{item.articleType}</span>
                                            </div>
                                        </div>

                                        <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-slate-900">{entry.title}</h3>
                                        <p className="mt-2 text-xs font-semibold text-slate-700">{item.collection}</p>
                                        <p className="mt-4 text-sm leading-7 text-slate-700">{item.description}</p>

                                        {meta ? (
                                            <div className="mt-4">
                                                <p className="text-sm font-medium text-slate-800">{meta}</p>
                                                <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-500">{readingTime}</p>
                                            </div>
                                        ) : null}

                                        <div className="mt-5 flex flex-wrap gap-2">
                                            {entry.notes.map((note) => (
                                                <span key={note} className="glass-chip rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-700">
                                                    {note}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="mt-6 flex flex-wrap gap-2">
                                            <Link
                                                href={createEntryHref(entry.slug)}
                                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-amber-100"
                                            >
                                                Read Article
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => toggleSaved(entry.slug)}
                                                disabled={!savedAvailable}
                                                aria-label={savedSlugs.includes(entry.slug) ? `Remove ${entry.title} from reading list` : `Save ${entry.title} to reading list`}
                                                className="inline-flex items-center justify-center rounded-full border border-amber-700/25 bg-amber-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {savedSlugs.includes(entry.slug) ? "Remove saved" : "Save for later"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => downloadEntry(entry)}
                                                aria-label={`Download ${entry.title}`}
                                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-white"
                                            >
                                                Download
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => printEntries([entry])}
                                                aria-label={`Print ${entry.title}`}
                                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-white"
                                            >
                                                Print
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void shareEntry(entry).then(setShareStatus)}
                                                aria-label={`Share ${entry.title}`}
                                                className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-white"
                                            >
                                                Share
                                            </button>
                                        </div>

                                        <label className="mt-5 flex items-center gap-3 text-sm font-medium text-slate-800">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleEntrySelection(entry.slug)}
                                                aria-label={`Select ${entry.title}`}
                                                className="h-4 w-4 rounded border-slate-900/20 bg-white text-amber-500 focus:ring-2 focus:ring-amber-300"
                                            />
                                            Select article
                                        </label>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
                {pageCount > 1 ? (
                    <nav aria-label="Article pages" className="mt-8 flex items-center justify-center gap-4">
                        <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-full border border-slate-900/20 bg-white px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40">Previous</button>
                        <span className="text-sm font-semibold text-slate-800">Page {currentPage} of {pageCount}</span>
                        <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-full border border-slate-900/20 bg-white px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40">Next</button>
                    </nav>
                ) : null}
            </div>
        </>
    );
}

const downloadEntries = (entries: JournalEntry[]) => {
    downloadMarkdown(entries.map(articleToMarkdown).join("\n---\n\n"), "selected-lab-journal-articles.md");
};
