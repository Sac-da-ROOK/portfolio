import { NextResponse } from "next/server";
import { fetchChessTournaments, RATING_REVALIDATE_SECONDS } from "@/lib/chess";

export const revalidate = 21600;

export async function GET() {
    try {
        const tournaments = await fetchChessTournaments();
        return NextResponse.json({ status: "ok", tournaments }, {
            headers: { "Cache-Control": `s-maxage=${RATING_REVALIDATE_SECONDS}, stale-while-revalidate=86400` },
        });
    } catch (error) {
        return NextResponse.json(
            { status: "unavailable", error: error instanceof Error ? error.message : "Unable to load US Chess tournaments." },
            { status: 503, headers: { "Cache-Control": "no-store" } },
        );
    }
}
