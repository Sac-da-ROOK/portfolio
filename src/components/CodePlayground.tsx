"use client";

import { useEffect, useRef, useState } from "react";

type Language = "Python" | "JavaScript";
type Run = { id: number; code: string; language: Language; html: string };

function sandboxHtml(origin: string) {
    const runtimeUrl = `${origin}/api/playground-runtime/`;
    const worker = `
        const runtimeUrl = ${JSON.stringify(runtimeUrl)};
        let outputCount = 0;
        const emit = (kind, text) => {
            if (kind === "output" && outputCount++ >= 100) return;
            postMessage({kind, text: kind === "output" && outputCount === 100 ? "Output limit reached." : String(text).slice(0, 4000)});
        };
        onmessage = async ({data}) => {
            try {
                if (data.language === "Python") {
                    importScripts(runtimeUrl + "pyodide.js");
                    const python = await loadPyodide({indexURL: runtimeUrl});
                    python.setStdout({batched: text => emit("output", text)});
                    python.setStderr({batched: text => emit("output", text)});
                    await python.runPythonAsync(data.code);
                } else {
                    const output = {log: (...args) => emit("output", args.map(String).join(" ")), error: (...args) => emit("output", args.map(String).join(" "))};
                    await new Function("console", data.code)(output);
                }
                emit("done", "Finished.");
            } catch (error) {
                emit("error", error instanceof Error ? error.message : String(error));
            }
        };
    `;
    const script = `
        const workerSource = ${JSON.stringify(worker)};
        let started = false;
        addEventListener("message", event => {
            if (event.source !== parent || started) return;
            started = true;
            const worker = new Worker(URL.createObjectURL(new Blob([workerSource], {type: "text/javascript"})));
            worker.onmessage = ({data}) => parent.postMessage({source: "portfolio-playground", ...data}, "*");
            worker.onerror = event => parent.postMessage({source: "portfolio-playground", kind: "error", text: event.message || "Worker failed."}, "*");
            worker.postMessage(event.data);
        });
    `;
    return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' ${runtimeUrl}; connect-src ${runtimeUrl}; worker-src blob:; base-uri 'none'; form-action 'none'"><script>${script}</script>`;
}

export default function CodePlayground() {
    const [language, setLanguage] = useState<Language>("Python");
    const [python, setPython] = useState('for number in range(1, 4):\n    print("Hello", number)');
    const [javascript, setJavascript] = useState('for (let number = 1; number <= 3; number++) {\n  console.log("Hello", number);\n}');
    const [output, setOutput] = useState("");
    const [run, setRun] = useState<Run | null>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const runId = useRef(0);

    useEffect(() => {
        if (!run) return;
        const timeout = window.setTimeout(() => {
            setOutput((current) => `${current}\nStopped: execution timed out.`.trim());
            setRun(null);
        }, run.language === "Python" ? 30000 : 3000);
        const onMessage = (event: MessageEvent) => {
            if (event.source !== iframeRef.current?.contentWindow || event.data?.source !== "portfolio-playground") return;
            const text = typeof event.data.text === "string" ? event.data.text.slice(0, 4000) : "";
            if (event.data.kind === "output") {
                setOutput((current) => `${current}${current ? "\n" : ""}${text}`.slice(0, 16000));
            } else if (event.data.kind === "done" || event.data.kind === "error") {
                if (event.data.kind === "error") setOutput((current) => `${current}${current ? "\n" : ""}Error: ${text}`.slice(0, 16000));
                else setOutput((current) => current || "(No output.)");
                setRun(null);
            }
        };
        window.addEventListener("message", onMessage);
        return () => { window.clearTimeout(timeout); window.removeEventListener("message", onMessage); };
    }, [run]);

    const start = () => {
        setOutput("");
        setRun({ id: ++runId.current, code: language === "Python" ? python : javascript, language, html: sandboxHtml(window.location.origin) });
    };

    return <section className="mt-8 rounded-[2rem] border border-slate-900/10 bg-white/85 p-6 sm:p-8" aria-labelledby="playground-title">
        <h2 id="playground-title" className="text-2xl font-semibold">Code playground</h2>
        <p className="mt-2 text-sm text-slate-700">Run small examples locally in an isolated browser workspace. Each run starts fresh; Python uses the standard library only.</p>
        <div className="mt-5 max-w-sm">
            <label htmlFor="playground-language" className="text-sm font-semibold">Language: {language}</label>
            <div className="mt-2 flex items-center gap-3 text-sm font-semibold"><span>Python</span><input id="playground-language" type="range" min="0" max="1" step="1" value={language === "Python" ? 0 : 1} onChange={(event) => setLanguage(event.target.value === "0" ? "Python" : "JavaScript")} aria-valuetext={language} className="w-full accent-amber-600" /><span>JavaScript</span></div>
        </div>
        <label className="mt-5 block text-sm font-semibold">Code
            <textarea spellCheck={false} value={language === "Python" ? python : javascript} onChange={(event) => language === "Python" ? setPython(event.target.value) : setJavascript(event.target.value)} className="mt-2 min-h-48 w-full rounded-xl border border-slate-900/20 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100" />
        </label>
        <div className="mt-4 flex gap-3">
            <button type="button" onClick={start} disabled={run !== null} className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold disabled:opacity-50">Run code</button>
            {run ? <button type="button" onClick={() => { setRun(null); setOutput((current) => `${current}\nStopped.`.trim()); }} className="rounded-full border border-slate-900/20 px-5 py-2 text-sm font-semibold">Stop</button> : null}
        </div>
        <p className="mt-4 text-sm font-semibold">Output {run ? "(running...)" : ""}</p>
        <pre aria-live="polite" className="mt-2 min-h-20 overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-sm text-slate-100">{output || (run ? "Starting..." : "Run code to see output.")}</pre>
        {run ? <iframe key={run.id} ref={iframeRef} title="Isolated code execution" sandbox="allow-scripts" srcDoc={run.html} onLoad={() => iframeRef.current?.contentWindow?.postMessage({ code: run.code, language: run.language }, "*")} className="hidden" /> : null}
    </section>;
}
