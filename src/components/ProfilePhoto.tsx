"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import GalleryLightbox from "@/components/GalleryLightbox";

export default function ProfilePhoto({ src, caption }: { src: string; caption: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" onClick={() => setIsOpen(true)} aria-label="Enlarge profile photo" className="relative mt-3 block h-56 w-full overflow-hidden rounded-2xl border-2 border-slate-900/20 bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:h-64 lg:h-72">
                <img
                    src={src}
                    alt="Portrait of Aarush Srivastava"
                    className="h-full w-full object-cover object-top"
                    loading="eager"
                    decoding="async"
                />
            </button>
            {isOpen ? createPortal(
                <GalleryLightbox
                    items={[{ src, caption, type: "photo", title: "Portrait of Aarush Srivastava" }]}
                    initialIndex={0}
                    onClose={() => setIsOpen(false)}
                    galleryHref="/gallery"
                />,
                document.body
            ) : null}
        </>
    );
}
