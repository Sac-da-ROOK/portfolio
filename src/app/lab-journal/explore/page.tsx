import Link from "next/link";
import Navbar from "@/components/Navbar";
import JournalLearningExplorer from "@/components/JournalLearningExplorer";
import { getPublishedJournalEntries } from "@/lib/journal-data";
import CodePlayground from "@/components/CodePlayground";

export const metadata = { title: "STEM Glossary and Concept Map", description: "Explore definitions and connections between Lab Journal topics." };

export default async function LearningExplorePage() {
    const entries = await getPublishedJournalEntries();
    return <main id="main-content" className="min-h-screen">
        <Navbar />
        <section className="section-shell px-4 pb-16 pt-28 sm:px-8 sm:pt-32">
            <div className="mx-auto max-w-6xl">
                <header className="rounded-[2rem] border border-slate-900/15 bg-white/80 p-6 sm:p-10">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">Lab Journal</p>
                    <h1 className="mt-4 text-4xl font-semibold text-slate-900">Explore STEM ideas</h1>
                    <p className="mt-4 text-slate-700">Find a definition, then follow its connections to related work.</p>
                    <Link href="/lab-journal" className="mt-5 inline-block rounded-full bg-amber-100 px-5 py-3 text-sm font-semibold">Back to Lab Journal</Link>
                </header>
                <JournalLearningExplorer entries={entries} />
                <CodePlayground />
            </div>
        </section>
    </main>;
}
