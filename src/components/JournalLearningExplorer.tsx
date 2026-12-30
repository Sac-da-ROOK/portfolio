"use client";

import Link from "next/link";
import { useState } from "react";
import { journalConcepts } from "@/lib/journal-learning";
import type { JournalEntry } from "@/lib/journal";

export default function JournalLearningExplorer({ entries }: { entries: JournalEntry[] }) {
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState(journalConcepts[0].id);
    const concept = journalConcepts.find((item) => item.id === selected)!;
    const filtered = journalConcepts.filter((item) => `${item.title} ${item.subject} ${item.definition}`.toLowerCase().includes(query.trim().toLowerCase()));
    const articleLinks = (slugs: string[]) => slugs.flatMap((slug) => {
        const entry = entries.find((item) => item.slug === slug);
        return entry ? [<li key={slug}><Link href={`/lab-journal/${entry.slug}`} className="text-blue-800 underline underline-offset-4">{entry.title}</Link></li>] : [];
    });

    return (
        <div className="mt-8 space-y-8">
            <section id="glossary" className="rounded-[2rem] border border-slate-900/10 bg-white/85 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">STEM glossary</h2>
                <p className="mt-2 text-slate-700">Search a growing set of terms and follow each one to related journal articles.</p>
                <label className="mt-5 block text-sm font-semibold">Search glossary
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-900/20 bg-white px-4 py-3 font-normal" placeholder="Try feedback or control group" />
                </label>
                <p role="status" className="mt-3 text-sm text-slate-700">{filtered.length} matching {filtered.length === 1 ? "term" : "terms"}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {filtered.map((item) => <article key={item.id} className="rounded-2xl border border-slate-900/10 bg-amber-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">{item.subject}</p>
                        <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-700">{item.definition}</p>
                        <ul className="mt-3 space-y-1 text-sm">{articleLinks(item.articles)}</ul>
                    </article>)}
                </div>
                {filtered.length === 0 ? <p className="mt-4 text-slate-700">No terms match this search.</p> : null}
            </section>
            <section id="concept-map" className="rounded-[2rem] border border-slate-900/10 bg-white/85 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">Interactive concept map</h2>
                <p className="mt-2 text-slate-700">Select a concept to explore its connections and supporting articles.</p>
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Concepts">
                    {journalConcepts.map((item) => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selected === item.id ? "border-amber-600 bg-amber-200" : "border-slate-900/20 bg-white hover:bg-amber-50"}`}>{item.title}</button>)}
                </div>
                <div className="mt-5 rounded-2xl bg-amber-50 p-5">
                    <h3 className="text-xl font-semibold">{concept.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{concept.definition}</p>
                    <p className="mt-4 text-sm font-semibold">Connected concepts</p>
                    <div className="mt-2 flex flex-wrap gap-2">{concept.related.map((id) => {
                        const related = journalConcepts.find((item) => item.id === id);
                        return related ? <button type="button" key={id} onClick={() => setSelected(id)} className="rounded-full border border-amber-700/30 bg-white px-3 py-1 text-sm font-semibold hover:bg-amber-100">{related.title}</button> : null;
                    })}</div>
                    <p className="mt-4 text-sm font-semibold">Explore articles</p>
                    <ul className="mt-2 space-y-1 text-sm">{articleLinks(concept.articles)}</ul>
                </div>
            </section>
        </div>
    );
}
