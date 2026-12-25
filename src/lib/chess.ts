import { buildChessRatingHistory, type ChessHistoryPoint } from "@/lib/chess-history";
import type { ChessTournament } from "@/lib/chess-tournaments";

const US_CHESS_API_BASE = "https://ratings-api.uschess.org/api/v1";
const US_CHESS_MEMBER_ID = "31082517";
const RATING_REVALIDATE_SECONDS = 21600;

type UsChessMemberEventsResponse = {
    items: Array<{
        id: string;
        name: string;
        startDate: string;
        endDate: string;
    }>;
};

type UsChessMemberGamesResponse = {
    items: Array<{
        section?: {
            id: string;
            number: number;
            name: string;
        };
        event?: {
            id: string;
            name: string;
            startDate: string;
            endDate: string;
            stateCode?: string;
        };
        player?: {
            color?: string;
            outcome?: string;
        };
        opponent?: {
            id: string;
            firstName?: string;
            lastName?: string;
            stateRep?: string;
            color?: string;
            outcome?: string;
        };
    }>;
    offset: number;
    pageSize: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
};

export async function fetchTournamentHistoryCount(): Promise<number> {
    try {
        const events = await fetchUsChessJson<UsChessMemberEventsResponse>(`/members/${US_CHESS_MEMBER_ID}/events?Offset=0&Size=1000`);
        return events.items?.length ?? 0;
    } catch {
        return 0;
    }
}

export async function fetchMatchesPlayedCount(): Promise<number> {
    try {
        let total = 0;
        let offset = 0;

        while (true) {
            const games = await fetchUsChessJson<UsChessMemberGamesResponse>(`/members/${US_CHESS_MEMBER_ID}/games?Offset=${offset}&Size=100`);
            total += games.items?.length ?? 0;

            if (!games.hasNextPage) {
                return total;
            }

            offset += games.pageSize ?? 100;
        }
    } catch {
        return 0;
    }
}

type UsChessMemberSectionsResponse = {
    items: Array<{
        id: string;
        sectionNumber: number;
        sectionName: string;
        event: {
            id: string;
            name: string;
            startDate: string;
            endDate: string;
            stateCode?: string;
        };
        ratingRecords: Array<{
            preRating?: number;
            postRating: number;
            preRatingDecimal?: number;
            postRatingDecimal?: number;
            postProvisionalGameCount?: number;
            ratingSource: string;
        }>;
    }>;
    offset: number;
    pageSize: number;
    hasNextPage: boolean;
};

export type ChessRatingResult =
    | {
        status: "ok";
        rating: number;
        previousRating?: number;
        eventId: string;
        eventName: string;
        eventUrl: string;
        profileUrl: string;
        sectionName: string;
        lastUpdated: string;
    }
    | {
        status: "unavailable";
        error: string;
        profileUrl: string;
    };

const profileUrl = `https://ratings.uschess.org/player/${US_CHESS_MEMBER_ID}`;

async function fetchUsChessJson<T>(path: string): Promise<T> {
    const response = await fetch(`${US_CHESS_API_BASE}${path}`, {
        headers: {
            Accept: "application/json",
        },
        next: { revalidate: RATING_REVALIDATE_SECONDS },
    });

    if (!response.ok) {
        throw new Error(`US Chess API returned ${response.status}.`);
    }

    return response.json() as Promise<T>;
}

function unavailable(error: string): ChessRatingResult {
    return {
        status: "unavailable",
        error,
        profileUrl,
    };
}

export async function fetchLatestChessRating(): Promise<ChessRatingResult> {
    try {
        const events = await fetchUsChessJson<UsChessMemberEventsResponse>(`/members/${US_CHESS_MEMBER_ID}/events?Offset=0&Size=1`);
        const latestEvent = events.items[0];

        if (!latestEvent) {
            return unavailable("No completed US Chess events were found.");
        }

        const sections = await fetchUsChessJson<UsChessMemberSectionsResponse>(`/members/${US_CHESS_MEMBER_ID}/sections?Offset=0&Size=20`);
        const latestSection = sections.items.find((item) => item.event.id === latestEvent.id);

        if (!latestSection) {
            return unavailable("The latest tournament section could not be identified.");
        }

        const regularRating = latestSection.ratingRecords.find((record) => record.ratingSource === "R");

        if (!regularRating) {
            return unavailable("The latest regular rating is not available.");
        }

        return {
            status: "ok",
            rating: regularRating.postRating,
            previousRating: regularRating.preRating,
            eventId: latestEvent.id,
            eventName: latestEvent.name,
            eventUrl: `https://ratings.uschess.org/event/${latestEvent.id}`,
            profileUrl,
            sectionName: regularRating.ratingSource,
            lastUpdated: latestEvent.endDate,
        };
    } catch (error) {
        return unavailable(error instanceof Error ? error.message : "Unable to load the current US Chess rating.");
    }
}

async function fetchChessSections(): Promise<UsChessMemberSectionsResponse["items"]> {
    const sections: UsChessMemberSectionsResponse["items"] = [];
    let offset = 0;

    while (true) {
        const page = await fetchUsChessJson<UsChessMemberSectionsResponse>(`/members/${US_CHESS_MEMBER_ID}/sections?Offset=${offset}&Size=100`);
        if (!Array.isArray(page.items) || typeof page.hasNextPage !== "boolean" ||
            !Number.isInteger(page.pageSize) || page.pageSize <= 0 || page.offset !== offset) {
            throw new Error("US Chess returned invalid rating history pagination.");
        }
        sections.push(...page.items);
        if (!page.hasNextPage) break;
        if (page.items.length === 0) throw new Error("US Chess returned an empty rating history page.");
        offset += page.pageSize;
    }

    return sections;
}

export async function fetchChessRatingHistory(): Promise<ChessHistoryPoint[]> {
    return buildChessRatingHistory(await fetchChessSections());
}

export async function fetchChessTournaments(): Promise<ChessTournament[]> {
    const sections = await fetchChessSections();
    return sections.map((section) => {
        if (typeof section.id !== "string" || !section.id ||
            typeof section.sectionName !== "string" || !Number.isInteger(section.sectionNumber) ||
            !section.event || !/^\d+$/.test(section.event.id) ||
            typeof section.event.name !== "string" || !section.event.name ||
            typeof section.event.endDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(section.event.endDate) ||
            !Array.isArray(section.ratingRecords)) {
            throw new Error("US Chess returned an invalid tournament record.");
        }
        for (const rating of section.ratingRecords) {
            if (!rating || typeof rating.ratingSource !== "string" ||
                !Number.isFinite(rating.postRating) ||
                (rating.preRating !== undefined && !Number.isFinite(rating.preRating)) ||
                (rating.preRatingDecimal !== undefined && !Number.isFinite(rating.preRatingDecimal)) ||
                (rating.postRatingDecimal !== undefined && !Number.isFinite(rating.postRatingDecimal)) ||
                (rating.postProvisionalGameCount !== undefined && !Number.isInteger(rating.postProvisionalGameCount))) {
                throw new Error("US Chess returned an invalid tournament rating.");
            }
        }
        return {
            id: section.id,
            eventId: section.event.id,
            name: section.event.name,
            date: section.event.endDate,
            state: section.event.stateCode ?? null,
            sectionNumber: section.sectionNumber,
            sectionName: section.sectionName,
            ratings: section.ratingRecords,
        };
    });
}

export { RATING_REVALIDATE_SECONDS, US_CHESS_MEMBER_ID, profileUrl as US_CHESS_PROFILE_URL };
