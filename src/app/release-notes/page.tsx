import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ReleaseNotesExplorer from "@/components/ReleaseNotesExplorer";
import { releaseNotes } from "@/lib/release-notes";

export const metadata: Metadata = {
    title: "Release Notes",
    description: "Follow the problems, changes, and solutions behind updates to my portfolio."
};

export default function ReleaseNotesPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <Navbar />
            <section className="section-shell px-6 pb-16 pt-28 sm:px-8 sm:pt-32">
                <div className="mx-auto max-w-6xl">
                    <header className="rounded-[2rem] border border-slate-900/15 bg-white/80 p-6 shadow-[12px_12px_0_rgba(15,23,42,0.08)] sm:p-10">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">Portfolio updates</p>
                        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-5xl">Release Notes</h1>
                        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">I document the problem, what I changed, how I approached it, and the solution. My first entry is also an example of this format. Times show when I recorded an entry, not when it was deployed.</p>
                        <Link href="/lab-journal/articles" className="mt-5 inline-flex rounded-full border border-slate-900/15 bg-amber-100 px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-amber-200">Explore the Lab Journal</Link>
                    </header>
                    <ReleaseNotesExplorer notes={releaseNotes} />
                </div>
            </section>
        </main>
    );
}
