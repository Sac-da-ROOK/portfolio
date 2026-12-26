"use client";

import { useEffect, useState } from "react";
import { CHESS_COM_PROFILE_URL } from "@/lib/chesscom";

type MatchesResult =
    | { status: "ok"; count: number }
    | { status: "unavailable"; error: string };

export default function ChessComMatchesCard() {
    const [result, setResult] = useState<MatchesResult | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        let loading = false;
        async function load() {
            if (loading) return;
            loading = true;
            try {
                const response = await fetch("/api/chess-com-matches", { signal: controller.signal, cache: "no-store" });
                const payload = (await response.json()) as MatchesResult;
                if (!response.ok || payload.status !== "ok") {
                    throw new Error(payload.status === "unavailable" ? payload.error : "Unable to load Chess.com matches.");
                }
                setResult(payload);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResult({ status: "unavailable", error: error instanceof Error ? error.message : "Unable to load Chess.com matches." });
                }
            } finally {
                loading = false;
            }
        }
        function refreshWhenVisible() {
            if (document.visibilityState === "visible") void load();
        }
        void load();
        const timer = window.setInterval(refreshWhenVisible, 5 * 60 * 1000);
        document.addEventListener("visibilitychange", refreshWhenVisible);
        return () => {
            controller.abort();
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", refreshWhenVisible);
        };
    }, []);

    return (
        <a href={CHESS_COM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="glass-card-soft rounded-2xl px-4 py-4 transition hover:-translate-y-0.5 hover:border-cyan-400/30 hover:bg-white/90">
            <p className="break-words text-[11px] uppercase tracking-[0.26em] text-slate-600">Chess.com Matches Played</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900" role="status">
                {!result ? "Loading..." : result.status === "ok" ? result.count.toLocaleString("en-US") : <span className="text-base">Unavailable</span>}
            </p>
            {result?.status === "unavailable" ? <span className="sr-only"> {result.error}</span> : null}
        </a>
    );
}
