"use client";

import { useMemo, useState } from "react";
import { filterReleaseNotes, type ReleaseNote, type ReleaseNoteFilters } from "@/lib/release-notes";

export default function ReleaseNotesExplorer({ notes }: { notes: ReleaseNote[] }) {
    const [query, setQuery] = useState("");
    const [area, setArea] = useState("All");
    const [type, setType] = useState("All");
    const [sort, setSort] = useState<ReleaseNoteFilters["sort"]>("newest");
    const [page, setPage] = useState(1);
    const areas = useMemo(() => Array.from(new Set(notes.map((note) => note.area))).sort(), [notes]);
    const types = useMemo(() => Array.from(new Set(notes.map((note) => note.type))).sort(), [notes]);
    const filtered = useMemo(() => filterReleaseNotes(notes, { query, area, type, sort }), [notes, query, area, type, sort]);
    const pageSize = 12;
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div className="mt-8">
            <div className="rounded-[2rem] border border-slate-900/10 bg-white/80 p-5 shadow-[8px_8px_0_rgba(15,23,42,0.04)] sm:p-6">
                <label className="block text-sm font-semibold text-slate-800">
                    Search release notes
                    <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search changes, problems, and solutions..." className="mt-1 w-full rounded-xl border border-slate-900/20 bg-slate-50 px-4 py-3 font-normal text-slate-900 focus:border-cyan-400 focus:outline-none" />
                </label>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <label className="text-sm font-semibold text-slate-800">Area
                        <select value={area} onChange={(event) => { setArea(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                            <option value="All">All areas</option>
                            {areas.map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>
                    </label>
                    <label className="text-sm font-semibold text-slate-800">Change type
                        <select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                            <option value="All">All types</option>
                            {types.map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>
                    </label>
                    <label className="text-sm font-semibold text-slate-800">Sort by
                        <select value={sort} onChange={(event) => { const value = event.target.value; if (value === "newest" || value === "oldest" || value === "area") setSort(value); setPage(1); }} className="mt-1 w-full rounded-xl border border-slate-900/20 bg-white p-3 font-normal">
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="area">Area, then newest</option>
                        </select>
                    </label>
                </div>
                <p role="status" className="mt-4 text-sm font-semibold text-slate-800">{filtered.length} matching {filtered.length === 1 ? "entry" : "entries"}</p>
            </div>
            {visible.length === 0 ? (
                <p className="mt-8 rounded-[2rem] border border-slate-900/10 bg-white/70 p-8 text-slate-700">No matching release notes yet.</p>
            ) : (
                <div className="mt-8 space-y-6">
                    {visible.map((note) => (
                        <article id={note.id} key={note.id} className="rounded-[2rem] border border-slate-900/15 bg-white/85 p-6 shadow-[8px_8px_0_rgba(15,23,42,0.04)] sm:p-8">
                            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-amber-800">{note.area} · {note.type}</p>
                            <h2 className="mt-3 text-2xl font-semibold text-slate-900">{note.title}</h2>
                            <p className="mt-2 text-sm text-slate-700"><time dateTime={note.recordedAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeStyle: "short", timeZone: "America/Chicago" }).format(new Date(note.recordedAt))}</time> Central Time · Entry recorded</p>
                            <p className="mt-4 leading-7 text-slate-700">{note.summary}</p>
                            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                                {[["The problem", note.problem], ["What I did", note.change], ["How I did it", note.implementation], ["The solution", note.solution]].map(([label, text]) => (
                                    <div key={label} className="rounded-xl bg-amber-50 p-4">
                                        <dt className="font-semibold text-slate-900">{label}</dt>
                                        <dd className="mt-2 text-sm leading-6 text-slate-700">{text}</dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    ))}
                </div>
            )}
            {filtered.length > 0 ? (
                <nav aria-label="Release note pages" className="mt-8 flex items-center justify-center gap-4">
                    <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-full border border-slate-900/20 bg-white px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40">Previous</button>
                    <span className="text-sm font-semibold text-slate-800">Page {currentPage} of {pageCount}</span>
                    <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-full border border-slate-900/20 bg-white px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40">Next</button>
                </nav>
            ) : null}
        </div>
    );
}
