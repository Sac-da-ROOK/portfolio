import { NextResponse } from "next/server";
import { fetchChessRatingHistory, RATING_REVALIDATE_SECONDS } from "@/lib/chess";

export const revalidate = 21600;

export async function GET() {
    try {
        const points = await fetchChessRatingHistory();
        return NextResponse.json({ status: "ok", points }, {
            headers: { "Cache-Control": `s-maxage=${RATING_REVALIDATE_SECONDS}, stale-while-revalidate=86400` },
        });
    } catch (error) {
        return NextResponse.json(
            { status: "unavailable", error: error instanceof Error ? error.message : "Unable to load US Chess rating history." },
            { status: 503, headers: { "Cache-Control": "no-store" } },
        );
    }
}
