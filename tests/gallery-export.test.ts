import { strict as assert } from "node:assert";
import { test } from "node:test";
import { unzipSync } from "fflate";
import { createGalleryDownload, galleryShareText, printGalleryItems, type GalleryExportItem } from "../src/lib/gallery-export";

const origin = "https://portfolio.example";
const items: GalleryExportItem[] = [
    { src: "/gallery/photo.png", type: "photo", title: "Photo" },
    { src: "/gallery/certificate.pdf", type: "pdf", title: "Certificate" },
];

const fetcher: typeof fetch = async (input) => {
    const name = new URL(String(input)).pathname.split("/").pop();
    return new Response(name === "photo.png" ? "image data" : "pdf data", {
        headers: { "content-type": name === "photo.png" ? "image/png" : "application/pdf" },
    });
};

test("downloads one original file or a ZIP containing all selected originals", async () => {
    const single = await createGalleryDownload([items[0]], origin, fetcher);
    assert.equal(single.filename, "photo.png");
    assert.equal(single.blob.type, "image/png");
    assert.equal(await single.blob.text(), "image data");

    const multiple = await createGalleryDownload(items, origin, fetcher);
    assert.equal(multiple.filename, "gallery-selection.zip");
    const contents = unzipSync(new Uint8Array(await multiple.blob.arrayBuffer()));
    assert.deepEqual(Object.keys(contents).sort(), ["certificate.pdf", "photo.png"]);
    assert.equal(new TextDecoder().decode(contents["photo.png"]), "image data");
    assert.equal(new TextDecoder().decode(contents["certificate.pdf"]), "pdf data");
});

test("rejects failed, duplicate, or external selections instead of exporting partial results", async () => {
    await assert.rejects(createGalleryDownload(items, origin, async () => new Response(null, { status: 503 })), /503/);
    await assert.rejects(createGalleryDownload([items[0], items[0]], origin, fetcher), /Duplicate/);
    await assert.rejects(createGalleryDownload([{ ...items[0], src: "https://other.example/photo.png" }], origin, fetcher), /invalid gallery address/);
    await assert.rejects(createGalleryDownload([], origin, fetcher), /Select at least one/);
});

test("shares the selected original media links", () => {
    assert.equal(galleryShareText(items, origin), "Photo: https://portfolio.example/gallery/photo.png\nCertificate: https://portfolio.example/gallery/certificate.pdf");
    assert.throws(() => galleryShareText([], origin), /Select at least one/);
});

test("prints photos and PDF previews, and lists videos as links", async () => {
    class Element {
        children: Element[] = [];
        textContent = "";
        href = "";
        src = "";
        alt = "";
        constructor(public tag: string) {}
        appendChild(child: Element) { this.children.push(child); }
        async decode() {}
    }
    const head = new Element("head");
    const body = new Element("body");
    let printed = false;
    const popup = {
        document: { title: "", head, body, createElement: (tag: string) => new Element(tag) },
        opener: {},
        focus() {},
        print() { printed = true; },
        close() {},
    };
    const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "window", { configurable: true, value: { open: () => popup } });
    try {
        await printGalleryItems([
            items[0],
            { ...items[1], previewSrc: "/gallery/previews/certificate.png" },
            { src: "/gallery/clip.webm", type: "video", title: "Video" },
        ], origin);
        const sections = body.children.filter((child) => child.tag === "section");
        assert.equal(printed, true);
        assert.equal(popup.opener, null);
        assert.equal(sections.length, 3);
        assert.equal(sections[0].children.find((child) => child.tag === "img")?.src, `${origin}/gallery/photo.png`);
        assert.equal(sections[1].children.find((child) => child.tag === "img")?.src, `${origin}/gallery/previews/certificate.png`);
        assert.match(sections[1].children.find((child) => child.tag === "p")?.textContent ?? "", /preview only/i);
        assert.equal(sections[2].children.find((child) => child.tag === "img"), undefined);
        assert.equal(sections[2].children.find((child) => child.tag === "a")?.href, `${origin}/gallery/clip.webm`);
    } finally {
        if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
        else Reflect.deleteProperty(globalThis, "window");
    }
});

test("reports blocked print windows", async () => {
    const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "window", { configurable: true, value: { open: () => null } });
    try {
        await assert.rejects(printGalleryItems(items, origin), /blocked/);
    } finally {
        if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
        else Reflect.deleteProperty(globalThis, "window");
    }
});
