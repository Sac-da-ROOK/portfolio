"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectData } from "@/lib/projects";

export default function ProjectComparison({ projects }: { projects: ProjectData[] }) {
    const [first, setFirst] = useState(projects[0]?.slug ?? "");
    const [second, setSecond] = useState(projects[1]?.slug ?? "");
    const selected = [first, second].map((slug) => projects.find((project) => project.slug === slug));
    if (projects.length < 2) return null;

    return <section className="mb-12 rounded-[2rem] border border-cyan-400/20 bg-[#0c1e2f] p-6 sm:p-8" aria-labelledby="compare-projects">
        <h2 id="compare-projects" className="text-2xl font-semibold text-white">Compare projects</h2>
        <p className="mt-2 text-sm text-slate-300">Choose two projects to compare their purpose, technology, and status.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[first, second].map((value, index) => <label key={index} className="text-sm font-semibold text-cyan-100">
                Project {index + 1}
                <select value={value} onChange={(event) => index === 0 ? setFirst(event.target.value) : setSecond(event.target.value)} className="mt-2 block w-full rounded-xl border border-cyan-400/30 bg-slate-950 p-3 text-white">
                    {projects.map((project) => <option key={project.slug} value={project.slug}>{project.title}</option>)}
                </select>
            </label>)}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {selected.map((project, index) => project ? <article key={index} className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                <dl className="mt-3 space-y-3 text-sm text-slate-300">
                    <div><dt className="font-semibold text-cyan-200">Purpose</dt><dd>{project.subtitle}</dd></div>
                    <div><dt className="font-semibold text-cyan-200">Status</dt><dd>{project.status}</dd></div>
                    <div><dt className="font-semibold text-cyan-200">Technology</dt><dd>{project.techStack.join(", ")}</dd></div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                    <Link href={`/projects/${project.slug}`} className="text-cyan-200 underline">Project details</Link>
                    {project.href ? <Link href={project.href} target="_blank" rel="noreferrer" className="text-cyan-200 underline">Live demo</Link> : null}
                </div>
            </article> : null)}
        </div>
    </section>;
}
