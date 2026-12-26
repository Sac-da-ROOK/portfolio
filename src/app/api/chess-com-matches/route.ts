import { NextResponse } from "next/server";
import { fetchChessComMatches } from "@/lib/chesscom-games";

export async function GET() {
    try {
        const count = await fetchChessComMatches();
        return NextResponse.json({ status: "ok", count }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        return NextResponse.json(
            { status: "unavailable", error: error instanceof Error ? error.message : "Unable to load Chess.com matches." },
            { status: 503, headers: { "Cache-Control": "no-store" } },
        );
    }
}
