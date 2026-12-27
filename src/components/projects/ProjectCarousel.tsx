"use client";

import Image from "next/image";
import { useState } from "react";

type ProjectCarouselProps = {
    title: string;
    images: { src: string; alt: string }[];
};

export default function ProjectCarousel({ title, images }: ProjectCarouselProps) {
    const [index, setIndex] = useState(0);

    if (images.length === 0) {
        return null;
    }

    const image = images[index];

    return (
        <div className="glass-card w-full shrink-0 overflow-hidden rounded-[2rem] p-1 lg:w-1/2" role="region" aria-roledescription="carousel" aria-label={`${title} screenshots`}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-slate-950">
                <Image src={image.src} alt={image.alt} fill className="object-contain" sizes="(max-width: 1024px) 100vw, 560px" loading="eager" />
                {images.length > 1 ? (
                    <>
                        <button type="button" onClick={() => setIndex((current) => (current - 1 + images.length) % images.length)} aria-label={`Previous ${title} screenshot`} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-slate-950/85 text-xl text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <span aria-hidden="true">‹</span>
                        </button>
                        <button type="button" onClick={() => setIndex((current) => (current + 1) % images.length)} aria-label={`Next ${title} screenshot`} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-slate-950/85 text-xl text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <span aria-hidden="true">›</span>
                        </button>
                        <p aria-live="polite" className="absolute bottom-3 left-4 rounded-full bg-slate-950/85 px-3 py-1 text-xs text-white">
                            {index + 1} / {images.length}
                            <span className="sr-only">: {image.alt}</span>
                        </p>
                    </>
                ) : null}
            </div>
        </div>
    );
}
