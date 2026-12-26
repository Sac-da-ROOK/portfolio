import Link from "next/link";
import AnimatedSection from "@/components/AnimatedSection";
import ChessComMatchesCard from "@/components/ChessComMatchesCard";
import CurrentChessRating from "@/components/CurrentChessRating";
import { getHeroStats } from "@/lib/website-stats";

const highlights = ["LEARN", "BUILD", "COMPETE", "REFLECT"];

export default async function Hero() {
    const heroStats = await getHeroStats();

    return (
        <section id="home" className="section-shell relative isolate overflow-hidden">
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div className="ambient-orb ambient-orb-one" />
                <div className="ambient-orb ambient-orb-two" />
                <div className="ambient-orb ambient-orb-three" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(250,204,21,0.26),transparent_42%)]" />
            </div>

            <div className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl flex-col justify-center px-4 pb-10 pt-20 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28">
                <AnimatedSection className="max-w-3xl" delay={20}>
                    <div className="inline-flex items-center rounded-full border-2 border-slate-900/20 bg-amber-200/70 px-4 py-2 text-[11px] font-semibold tracking-[0.3em] text-slate-900 uppercase">
                        Student STEM Portfolio
                    </div>

                    <h1 className="mt-8 text-[clamp(2.75rem,8vw,5rem)] font-semibold tracking-[-0.02em] text-slate-900">
                        Aarush Srivastava
                    </h1>

                    <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg lg:text-xl">
                        Student • Mathematics • Science • Computing • Chess
                    </p>

                    <p className="mt-4 text-xs uppercase tracking-[0.32em] text-amber-900">Grade 7 • Student • Mathematics • Science • Computing • Chess</p>

                    <div className="mt-7 flex flex-wrap gap-3">
                        {highlights.map((item) => (
                            <span
                                key={item}
                                className="glass-chip rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-[0.22em] text-slate-800"
                            >
                                {item}
                            </span>
                        ))}
                    </div>

                    <p className="mt-8 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
                        I’m a student who enjoys understanding how things work, solving challenging problems, and turning ideas into projects. I’m currently exploring mathematics, biology, computer science, robotics, and chess while documenting what I learn along the way.
                    </p>

                    <div className="mt-10 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                        {heroStats.map((stat) => (
                            stat.label === "Chess.com Matches Played" ? (
                                <ChessComMatchesCard key={stat.label} />
                            ) : (
                                <Link key={stat.label} href={stat.href} className="glass-card-soft rounded-2xl px-4 py-4 transition hover:-translate-y-0.5 hover:border-cyan-400/30 hover:bg-white/90" aria-label={`${stat.label}: ${stat.value}. ${stat.definition}`}>
                                    <p className="break-words text-[11px] uppercase tracking-[0.26em] text-slate-600">{stat.label}</p>
                                    <p className="mt-1 text-2xl font-semibold text-slate-900">{stat.value}</p>
                                </Link>
                            )
                        ))}
                        <CurrentChessRating variant="hero" />
                    </div>
                    <p className="mt-2 text-xs text-slate-600">Chess.com data is provided by its public API; this site is not affiliated with Chess.com.</p>

                    <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
                        <Link
                            href="#competitions"
                            className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-slate-900/20 bg-amber-300 px-6 py-3 text-sm font-semibold text-slate-900 ui-transition hover:-translate-y-0.5 hover:bg-amber-200"
                        >
                            View Highlights
                        </Link>
                        <Link
                            href="#contact"
                            className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-slate-900/20 bg-white/85 px-6 py-3 text-sm font-semibold text-slate-900 ui-transition hover:-translate-y-0.5 hover:bg-amber-100"
                        >
                            Contact
                        </Link>
                    </div>
                </AnimatedSection>

                <div className="mt-10 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                    <AnimatedSection className="interactive-card glass-card rounded-3xl p-5 ui-transition hover:-translate-y-1 hover:border-cyan-400/30" delay={70}>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-600">Profile</p>
                        <div className="relative mt-3 h-56 overflow-hidden rounded-2xl border-2 border-slate-900/20 bg-amber-50 sm:h-64 lg:h-72">
                            <img
                                src="/images/profile/aarush-headshot.png"
                                alt="Portrait of Aarush Srivastava"
                                className="h-full w-full object-cover object-[50%_18%]"
                                loading="eager"
                                decoding="async"
                            />
                        </div>
                    </AnimatedSection>

                    <AnimatedSection className="interactive-card glass-card rounded-3xl p-5 ui-transition hover:-translate-y-1 hover:border-cyan-400/30" delay={120}>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-600">Core activities</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {[
                                { title: "LEARN", note: "Math, biology, CS, and scientific ideas" },
                                { title: "BUILD", note: "Projects, robotics, and software experiments" },
                                { title: "COMPETE", note: "STEM challenges and strategic problem solving" },
                                { title: "REFLECT", note: "Notes, journals, and what I’m learning" }
                            ].map((item) => (
                                <div key={item.title} className="glass-card-soft rounded-2xl px-4 py-3 text-sm text-slate-700">
                                    <p className="font-semibold uppercase tracking-[0.18em] text-slate-900">{item.title}</p>
                                    <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-slate-600">{item.note}</p>
                                </div>
                            ))}
                        </div>
                    </AnimatedSection>
                </div>
            </div>
        </section>
    );
}
