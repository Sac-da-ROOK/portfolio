import Image from "next/image";
import type { ProjectData } from "@/lib/projects";

type ProjectGalleryProps = {
    project: ProjectData;
};

export default function ProjectGallery({ project }: ProjectGalleryProps) {
    const images = project.cardScreenshots ?? [];

    if (images.length === 0) {
        return null;
    }

    return (
        <section className="mt-16 space-y-8">
            <div>
                <h2 className="text-2xl font-semibold text-white">Project gallery</h2>
                <p className="mt-4 text-base leading-8 text-slate-300">
                    Quick visual highlights from the experience and interface.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {images.map((image) => (
                    <div key={image.src} className="glass-card relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-slate-950">
                        <Image src={image.src} alt={image.alt} fill className="object-contain" sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" />
                    </div>
                ))}
            </div>
        </section>
    );
}
