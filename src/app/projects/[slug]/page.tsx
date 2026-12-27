import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Section from "@/components/Section";
import ProjectFooter from "@/components/projects/ProjectFooter";
import ProjectGallery from "@/components/projects/ProjectGallery";
import ProjectHero from "@/components/projects/ProjectHero";
import ProjectTestReport from "@/components/projects/ProjectTestReport";
import { getProjectBySlug, getProjectSlugs, metadataForProject, projects } from "@/lib/projects";
import { projectTestReports } from "@/lib/project-testing";

type ProjectPageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export function generateStaticParams() {
    return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
    const { slug } = await params;
    const project = getProjectBySlug(slug);

    if (!project) {
        return {
            title: "Project not found | Portfolio",
            description: "The project you are looking for could not be found.",
        };
    }

    return metadataForProject(project);
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
    const { slug } = await params;
    const project = getProjectBySlug(slug);

    if (!project) {
        notFound();
    }

    const overview = project.overview || "This project is still being documented. I will add a clearer overview here as I refine the project and its purpose.";
    const problem = project.problem || "This project is still being documented. I will add a clearer description of the problem or idea behind it later.";
    const whyChosen = project.whyChosen || project.why || "This section is still being documented. I will explain what made the problem interesting and worth exploring.";
    const hypothesisGoal = project.hypothesisGoal || "I approached this project with a testable goal: to turn an idea into a working system and learn from the outcome.";
    const design = project.design || project.approach || "This project is still being documented. I will add the technical approach and key decisions here as the project develops.";
    const tools = project.tools && project.tools.length > 0 ? project.tools : project.techStack;
    const experiment = project.experiment || "I ran the build and testing process iteratively, adjusting the system based on actual results and observations.";
    const challenges = project.challenges && project.challenges.length > 0 ? project.challenges : ["This section is still being documented. I will add the main challenges I faced and how I addressed them later."];
    const results = project.results && project.results.length > 0 ? project.results : [project.result || "This project is still being documented. I will add the final outcome and impact here as the work evolves."];
    const failure = project.failure || "Every design process includes mistakes. I recorded what did not work as carefully as what did, because those failures shaped the final version.";
    const whatChanged = project.whatChanged && project.whatChanged.length > 0 ? project.whatChanged : ["The first version exposed useful issues, and I revised the design based on testing and reflection."];
    const learnings = project.learnings && project.learnings.length > 0 ? project.learnings : ["This section is still being documented. I will add what I learned from building this project later."];
    const nextVersion = project.nextSteps && project.nextSteps.length > 0 ? project.nextSteps : ["I will add future improvements and ideas for this project later."];
    const sourceSnapshot = project.sourceSnapshot;
    const testReport = projectTestReports[project.slug];
    const relatedProjects = projects
        .filter((item) => item.slug !== project.slug)
        .slice(0, 3);

    return (
        <main className="min-h-screen bg-[#050b16] text-slate-100">
            <Navbar theme="cs" />

            <div className="relative overflow-hidden pt-24 sm:pt-28">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_24%),radial-gradient(circle_at_80%_10%,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_#050b16_0%,_#0a1325_42%,_#071421_100%)]" />

                <div className="relative z-10">
                    <Section
                        id="project-detail"
                        aria-labelledby="project-detail-heading"
                        className="border border-cyan-400/15"
                        style={{
                            background:
                                "radial-gradient(circle at 15% 0%, rgba(34, 211, 238, 0.14), transparent 38%), radial-gradient(circle at 85% 10%, rgba(45, 212, 191, 0.14), transparent 48%), linear-gradient(180deg, rgba(8, 26, 42, 0.97), rgba(8, 20, 33, 0.96))"
                        }}
                    >
                        <div className="mx-auto max-w-6xl">
                            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-cyan-100/80">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link href="/" className="transition hover:text-white">Home</Link>
                                    <span aria-hidden="true">/</span>
                                    <Link href="/projects" className="transition hover:text-white">Projects</Link>
                                    <span aria-hidden="true">/</span>
                                    <span className="text-white">{project.title}</span>
                                </div>
                            </nav>

                            <div className="mb-8 flex items-center justify-start">
                                <Link href="/projects" className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-[#0a1830]/80 px-4 py-2 text-sm font-medium !text-cyan-100 transition hover:border-cyan-300/40 hover:bg-[#0d2340]">
                                    ← Back to Projects
                                </Link>
                            </div>

                            <ProjectHero project={project} />

                            <article className="mt-10 rounded-[2rem] border border-cyan-400/20 bg-[#0a1727] p-5 shadow-[0_0_45px_rgba(14,116,144,0.08)] sm:p-7 lg:p-10">
                                <div className="mb-10 flex flex-wrap items-center gap-3 border-b border-cyan-400/10 pb-6 text-sm !text-slate-200">
                                    <span className="rounded-full border border-cyan-400/20 bg-[#0e2438] px-3 py-1.5 font-medium !text-cyan-100">
                                        {project.status}
                                    </span>
                                    {project.techStack.map((tech) => (
                                        <span key={tech} className="rounded-full border border-emerald-400/20 bg-[#102a26] px-3 py-1.5 font-medium !text-emerald-100">
                                            {tech}
                                        </span>
                                    ))}
                                </div>

                                <div className="space-y-6 !text-slate-200">
                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d1e2f] p-5 sm:p-6">
                                        <p className="text-xs font-semibold uppercase tracking-[0.32em] !text-cyan-200">Overview</p>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{overview}</p>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d1f32] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Problem</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{problem}</p>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2236] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Why I chose it</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{whyChosen}</p>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#112731] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Hypothesis / Goal</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{hypothesisGoal}</p>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0e2237] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Design</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{design}</p>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0f2534] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Tools</h2>
                                        <div className="mt-5 flex flex-wrap gap-3">
                                            {tools.map((tool) => (
                                                <span key={tool} className="rounded-full border border-emerald-400/25 bg-[#102a26] px-3 py-1.5 text-sm font-medium !text-emerald-100">{tool}</span>
                                            ))}
                                        </div>

                                        {project.stackBreakdown ? (
                                            <div className="mt-6 grid gap-4 md:grid-cols-2">
                                                {Object.entries(project.stackBreakdown).map(([category, values]) => (
                                                    <div key={category} className="rounded-[1.25rem] border border-cyan-400/15 bg-[#0d1b2d] p-4">
                                                        <p className="text-[10px] uppercase tracking-[0.28em] text-cyan-200">{category}</p>
                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            {values.map((value) => (
                                                                <span key={value} className="rounded-full border border-slate-600/60 bg-slate-900/60 px-2.5 py-1 text-xs text-slate-200">{value}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : null}

                                        {project.architectureNote ? (
                                            <div className="mt-6 rounded-[1.25rem] border border-cyan-400/15 bg-[#0f1f2f] p-4">
                                                <p className="text-[10px] uppercase tracking-[0.28em] text-cyan-200">Architecture note</p>
                                                <p className="mt-3 text-base leading-7 text-slate-100">{project.architectureNote}</p>
                                            </div>
                                        ) : null}

                                        {project.lastReviewed ? (
                                            <p className="mt-4 text-sm text-slate-300">Last reviewed: {project.lastReviewed}</p>
                                        ) : null}
                                    </section>

                                    {!testReport ? <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d1f2d] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Experiment / Build</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{experiment}</p>
                                    </section> : null}

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2236] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Results</h2>
                                        {testReport ? <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{testReport.summary}</p> : <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-6 text-base leading-8 !text-slate-100 sm:text-lg">
                                            {results.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>}
                                    </section>

                                    {testReport ? <ProjectTestReport report={testReport} /> : <><section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2431] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">What Failed</h2>
                                        <p className="mt-4 max-w-3xl text-base leading-8 !text-slate-100 sm:text-lg">{failure}</p>
                                        <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-6 text-base leading-8 !text-slate-100 sm:text-lg">
                                            {challenges.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#112d39] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">What I Changed</h2>
                                        <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-6 text-base leading-8 !text-slate-100 sm:text-lg">
                                            {whatChanged.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </section>
                                    </>}

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d1f2d] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">What I learned</h2>
                                        <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-6 text-base leading-8 !text-slate-100 sm:text-lg">
                                            {learnings.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0f2534] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Next version</h2>
                                        <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-6 text-base leading-8 !text-slate-100 sm:text-lg">
                                            {nextVersion.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </section>

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2431] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Source Code</h2>
                                        {project.repo ? (
                                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                                <a href={project.repo} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-full border border-cyan-300/30 bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-cyan-50 transition hover:border-cyan-200/50 hover:from-cyan-500/30 hover:to-emerald-500/30">
                                                    View GitHub Repository
                                                </a>
                                                {sourceSnapshot ? (
                                                    <a href={`${project.repo}/tree/${sourceSnapshot.commit}`} target="_blank" rel="noreferrer" className="text-sm font-semibold !text-cyan-100 underline underline-offset-4">
                                                        View source snapshot ({sourceSnapshot.commit.slice(0, 7)})
                                                    </a>
                                                ) : null}
                                            </div>
                                        ) : (
                                            <p className="mt-4 text-base leading-7 !text-slate-100">Source code is not publicly available.{project.href ? " The live demo is linked above." : ""}</p>
                                        )}
                                        <p className="mt-4 text-sm leading-7 !text-slate-200">
                                            Source last updated: {sourceSnapshot?.sourceUpdated ?? "Not recorded"}.
                                            {" "}{sourceSnapshot
                                                ? `Demo: HTTP 200 on ${sourceSnapshot.checked}, when its HTML matched this source snapshot. The deployment commit has not been independently confirmed.`
                                                : project.href
                                                    ? "Demo: Link provided; current availability has not been recorded."
                                                    : "Demo: Not listed."}
                                        </p>
                                    </section>

                                    {project.repo && sourceSnapshot ? (
                                        <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2431] p-5 sm:p-6">
                                            <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Implementation Highlights</h2>
                                            <ul className="mt-4 space-y-4">
                                                {sourceSnapshot.highlights.map((highlight) => (
                                                    <li key={highlight.title} className="text-base leading-7 !text-slate-100">
                                                        <a href={`${project.repo}/blob/${sourceSnapshot.commit}/index.html#${highlight.lines}`} target="_blank" rel="noreferrer" className="font-semibold !text-cyan-100 underline underline-offset-4">{highlight.title} — index.html</a>
                                                        <p className="mt-1">{highlight.description}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </section>
                                    ) : null}

                                    <section className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2431] p-5 sm:p-6">
                                        <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Core features</h2>
                                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                            {project.features.map((feature) => (
                                                <div key={feature} className="rounded-[1.25rem] border border-cyan-400/20 bg-[#132d3d] px-4 py-4 text-sm font-medium !text-cyan-50">
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                </div>
                            </article>

                            <ProjectGallery project={project} />

                            <section className="mt-10 rounded-[2rem] border border-cyan-400/20 bg-[#0a1830]/80 p-5 sm:p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-2xl font-semibold tracking-[-0.03em] text-white">Related projects</h2>
                                    <Link href="/projects" className="text-sm font-semibold text-cyan-200 transition hover:text-white">Browse all projects →</Link>
                                </div>

                                <div className="mt-5 grid gap-4 md:grid-cols-3">
                                    {relatedProjects.map((related) => (
                                        <Link key={related.slug} href={`/projects/${related.slug}`} className="rounded-[1.5rem] border border-cyan-400/15 bg-[#102238] p-4 transition hover:border-cyan-300/40 hover:bg-[#122a42]">
                                            <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-200">{related.status}</p>
                                            <h3 className="mt-2 text-lg font-semibold text-white">{related.title}</h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-300">{related.subtitle}</p>
                                        </Link>
                                    ))}
                                </div>
                            </section>

                            <ProjectFooter />
                        </div>
                    </Section>
                </div>
            </div>
        </main>
    );
}
