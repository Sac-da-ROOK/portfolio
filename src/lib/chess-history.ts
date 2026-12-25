export type ChessRatingSource = "R" | "Q" | "B";

export type ChessHistoryPoint = {
    date: string;
    ratings: Partial<Record<ChessRatingSource, number>>;
};

export type ChessHistorySection = {
    event: { endDate: string };
    ratingRecords: Array<{ ratingSource: string; postRating: number }>;
};

export function buildChessRatingHistory(sections: ChessHistorySection[]): ChessHistoryPoint[] {
    const ordered = sections.map((section, index) => {
        const date = section.event?.endDate;
        const parsed = typeof date === "string" ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || !Array.isArray(section.ratingRecords)) {
            throw new Error("US Chess returned an invalid rating history record.");
        }
        return { section, index, date };
    }).sort((a, b) => a.date.localeCompare(b.date) || b.index - a.index);

    const points: ChessHistoryPoint[] = [];
    const ratings: ChessHistoryPoint["ratings"] = {};

    for (const { section, date } of ordered) {
        let changed = false;
        for (const record of section.ratingRecords) {
            if (!record || typeof record.ratingSource !== "string") {
                throw new Error("US Chess returned an invalid historical rating.");
            }
            if (record.ratingSource !== "R" && record.ratingSource !== "Q" && record.ratingSource !== "B") continue;
            if (typeof record.postRating !== "number" || !Number.isFinite(record.postRating) || record.postRating <= 0) {
                throw new Error("US Chess returned an invalid historical rating.");
            }
            ratings[record.ratingSource] = record.postRating;
            changed = true;
        }
        if (!changed) continue;

        const point = { date, ratings: { ...ratings } };
        if (points.length && points[points.length - 1].date === date) {
            points[points.length - 1] = point;
        } else {
            points.push(point);
        }
    }

    return points;
}
