"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type BookCarouselProps = {
    title: string;
    short: string;
    cover: string;
    favoriteConcept: string;
    ideas: string[];
    coverImage?: { src: string; source: string };
};

export default function BookCarousel({ title, short, cover, favoriteConcept, ideas, coverImage }: BookCarouselProps) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [imageUnavailable, setImageUnavailable] = useState(false);
    const prefersReducedMotion = usePrefersReducedMotion();
    const slides = [
        ...(coverImage ? [{ label: "Book cover", text: "", image: coverImage }] : []),
        { label: "Favorite concept", text: favoriteConcept },
        ...ideas.map((idea, ideaIndex) => ({ label: `Idea ${ideaIndex + 1}`, text: idea })),
    ];
    const slide = slides[index];

    useEffect(() => {
        if (paused || prefersReducedMotion) return;
        const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), 15000);
        return () => window.clearTimeout(timer);
    }, [index, paused, prefersReducedMotion, slides.length]);

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label={`${title} highlights`}
            onFocusCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget) && event.target.matches(":focus-visible")) setPaused(true);
            }}
            className={`relative flex min-h-72 flex-col overflow-hidden rounded-[1.5rem] border border-slate-300 bg-gradient-to-br ${cover} p-4 text-slate-900 shadow-inner`}
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-700">{slide.label}</span>
                <span className="rounded-full bg-white/80 px-2 py-1 text-xs font-semibold text-slate-800">{index + 1} / {slides.length}</span>
            </div>

            <div className="flex min-h-48 flex-1 items-center justify-center py-4">
                {"image" in slide && slide.image ? (
                    imageUnavailable ? (
                        <p className="text-center text-sm font-medium text-slate-800">Cover image unavailable. The source link is below.</p>
                    ) : (
                        <div className="relative h-48 w-full">
                            <Image src={slide.image.src} alt={`Cover of ${title}`} fill unoptimized sizes="260px" className="object-contain" onError={() => setImageUnavailable(true)} />
                        </div>
                    )
                ) : (
                    <div className="w-full">
                        <span aria-hidden="true" className="text-3xl font-black tracking-[0.12em] text-slate-700">{short}</span>
                        <p className="mt-4 text-base font-semibold leading-6 text-slate-900">{slide.text}</p>
                    </div>
                )}
            </div>

            {"image" in slide && slide.image ? (
                <a href={slide.image.source} target="_blank" rel="noopener noreferrer" className="mb-3 text-xs font-medium text-slate-800 underline underline-offset-2">
                    Public-domain cover · Wikimedia Commons
                </a>
            ) : null}
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => setIndex((current) => (current - 1 + slides.length) % slides.length)} aria-label={`Previous ${title} highlight`} className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-500 bg-white/90 text-xl text-slate-900 hover:bg-white">
                    <span aria-hidden="true">‹</span>
                </button>
                <button type="button" onClick={() => setIndex((current) => (current + 1) % slides.length)} aria-label={`Next ${title} highlight`} className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-500 bg-white/90 text-xl text-slate-900 hover:bg-white">
                    <span aria-hidden="true">›</span>
                </button>
                {!prefersReducedMotion ? (
                    <button type="button" onClick={() => setPaused((current) => !current)} className="ml-auto min-h-10 rounded-full border border-slate-500 bg-white/90 px-3 text-xs font-semibold text-slate-900 hover:bg-white">
                        {paused ? "Play" : "Pause"}<span className="sr-only"> {title} carousel</span>
                    </button>
                ) : null}
            </div>
        </div>
    );
}
