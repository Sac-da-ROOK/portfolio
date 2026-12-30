import { readFile } from "node:fs/promises";
import path from "node:path";

const assets: Record<string, string> = {
    "pyodide.js": "text/javascript; charset=utf-8",
    "pyodide.asm.js": "text/javascript; charset=utf-8",
    "pyodide.asm.wasm": "application/wasm",
    "python_stdlib.zip": "application/zip",
    "pyodide-lock.json": "application/json",
};

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    if (!Object.hasOwn(assets, file)) return new Response("Not found", { status: 404 });
    const data = await readFile(path.join(process.cwd(), "node_modules", "pyodide", file));
    return new Response(new Uint8Array(data), {
        headers: {
            "Content-Type": assets[file],
            "Access-Control-Allow-Origin": "*",
            "Cross-Origin-Resource-Policy": "cross-origin",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
