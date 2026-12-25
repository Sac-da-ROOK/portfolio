import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildChessRatingHistory, type ChessHistorySection } from "../src/lib/chess-history";

function section(date: string, ...records: Array<[string, number]>): ChessHistorySection {
    return {
        event: { endDate: date },
        ratingRecords: records.map(([ratingSource, postRating]) => ({ ratingSource, postRating })),
    };
}

test("keeps event dates within a month and carries forward existing ratings", () => {
    const points = buildChessRatingHistory([
        section("2026-02-20", ["R", 800]),
        section("2026-02-01", ["Q", 600], ["B", 700]),
        section("2026-01-05", ["R", 500], ["Q", 450]),
    ]);

    assert.deepEqual(points, [
        { date: "2026-01-05", ratings: { R: 500, Q: 450 } },
        { date: "2026-02-01", ratings: { R: 500, Q: 600, B: 700 } },
        { date: "2026-02-20", ratings: { R: 800, Q: 600, B: 700 } },
    ]);
});

test("uses the last result from same-day sections in newest-first API order", () => {
    assert.deepEqual(buildChessRatingHistory([
        section("2026-05-01", ["R", 750]),
        section("2026-05-01", ["R", 700], ["Q", 650]),
    ]), [{ date: "2026-05-01", ratings: { R: 750, Q: 650 } }]);
});

test("ignores unrelated ratings and rejects malformed dates and ratings", () => {
    assert.deepEqual(buildChessRatingHistory([section("2026-01-01", ["X", 100])]), []);
    assert.throws(() => buildChessRatingHistory([section("2026-02-30", ["R", 500])]), /invalid rating history record/);
    assert.throws(() => buildChessRatingHistory([section("2026-01-01", ["R", 0])]), /invalid historical rating/);
});
