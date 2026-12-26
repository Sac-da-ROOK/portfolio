import { zip } from "fflate";

export type GalleryExportItem = {
    src: string;
    previewSrc?: string;
    type: "photo" | "video" | "pdf";
    title: string;
    caption?: string;
};

function mediaUrl(src: string, origin: string) {
    const url = new URL(src, origin);
    if (url.origin !== origin || !url.pathname.startsWith("/gallery/")) {
        throw new Error("A selected file has an invalid gallery address.");
    }
    return url;
}

function mediaName(url: URL) {
    const name = decodeURIComponent(url.pathname.substring(url.pathname.lastIndexOf("/") + 1));
    if (!name || name === "." || name === ".." || /[/\\]/.test(name)) {
        throw new Error("A selected file has an invalid filename.");
    }
    return name;
}

export async function createGalleryDownload(
    items: GalleryExportItem[],
    origin: string,
    fetcher: typeof fetch = fetch,
): Promise<{ blob: Blob; filename: string }> {
    if (items.length === 0) throw new Error("Select at least one gallery item.");

    const names = new Set<string>();
    const files = await Promise.all(items.map(async (item) => {
        const url = mediaUrl(item.src, origin);
        const name = mediaName(url);
        if (names.has(name)) throw new Error(`Duplicate gallery filename: ${name}`);
        names.add(name);
        const response = await fetcher(url.href);
        if (!response.ok) throw new Error(`Could not download ${name} (HTTP ${response.status}).`);
        return { name, bytes: new Uint8Array(await response.arrayBuffer()), type: response.headers.get("content-type") ?? "application/octet-stream" };
    }));

    if (files.length === 1) {
        const file = files[0];
        return { blob: new Blob([file.bytes], { type: file.type }), filename: file.name };
    }

    const input: Record<string, Uint8Array> = Object.create(null);
    files.forEach((file) => { input[file.name] = file.bytes; });
    const archive = await new Promise<Uint8Array>((resolve, reject) => {
        zip(input, { level: 0 }, (error, data) => error ? reject(error) : resolve(data));
    });
    return { blob: new Blob([Uint8Array.from(archive).buffer], { type: "application/zip" }), filename: "gallery-selection.zip" };
}

export function galleryShareText(items: GalleryExportItem[], origin: string) {
    if (items.length === 0) throw new Error("Select at least one gallery item.");
    return items.map((item) => `${item.title}: ${mediaUrl(item.src, origin).href}`).join("\n");
}

export async function printGalleryItems(items: GalleryExportItem[], origin: string) {
    if (items.length === 0) throw new Error("Select at least one gallery item.");
    const printWindow = window.open("", "_blank");
    if (!printWindow) throw new Error("The print window was blocked. Allow pop-ups and try again.");
    printWindow.opener = null;

    try {
        const doc = printWindow.document;
        doc.title = "Selected Gallery Media";
        const style = doc.createElement("style");
        style.textContent = "body{font-family:Arial,sans-serif;color:#111827;margin:32px;line-height:1.5}section{break-before:page}section:first-of-type{break-before:auto}img{display:block;max-width:100%;max-height:8in;object-fit:contain}p{color:#374151}a{overflow-wrap:anywhere}";
        doc.head.appendChild(style);
        const heading = doc.createElement("h1");
        heading.textContent = "Selected Gallery Media";
        doc.body.appendChild(heading);
        const images: Array<{ image: HTMLImageElement; title: string }> = [];

        for (const item of items) {
            const section = doc.createElement("section");
            const title = doc.createElement("h2");
            title.textContent = item.title;
            section.appendChild(title);
            const previewSrc = item.type === "photo" ? item.src : item.type === "pdf" ? item.previewSrc : undefined;
            if (previewSrc) {
                const image = doc.createElement("img");
                image.alt = item.caption || item.title;
                image.src = mediaUrl(previewSrc, origin).href;
                section.appendChild(image);
                images.push({ image, title: item.title });
            }
            if (item.caption) {
                const caption = doc.createElement("p");
                caption.textContent = item.caption;
                section.appendChild(caption);
            }
            if (item.type !== "photo") {
                const note = doc.createElement("p");
                note.textContent = item.type === "pdf"
                    ? item.previewSrc ? "PDF preview only. Open the original to print all pages." : "No PDF preview available. Open the original to print it."
                    : "Video: open the original to watch.";
                section.appendChild(note);
            }
            const link = doc.createElement("a");
            link.href = mediaUrl(item.src, origin).href;
            link.textContent = link.href;
            section.appendChild(link);
            doc.body.appendChild(section);
        }

        await Promise.all(images.map(async ({ image, title }) => {
            try {
                await image.decode();
            } catch {
                throw new Error(`Could not load the print preview for ${title}.`);
            }
        }));
        printWindow.focus();
        printWindow.print();
    } catch (error) {
        printWindow.close();
        throw error;
    }
}
