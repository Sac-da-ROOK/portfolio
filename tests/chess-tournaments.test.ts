import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filterChessTournaments, type ChessTournament } from "../src/lib/chess-tournaments";

const tournaments: ChessTournament[] = [
    { id: "1", eventId: "202611070683", name: "Illinois All Grade", date: "2026-11-07", state: "IL", sectionNumber: 7, sectionName: "7th Grade", ratings: [{ ratingSource: "R", preRating: 935, postRating: 943 }, { ratingSource: "Q", postRating: 925 }] },
    { id: "2", eventId: "202604040733", name: "North Chicago Cup - Blitz", date: "2026-04-04", state: "IL", sectionNumber: 1, sectionName: "Blitz", ratings: [{ ratingSource: "B", postRating: 724 }] },
    { id: "3", eventId: "202503010001", name: "Illinois Swiss", date: "2025-03-01", state: "IL", sectionNumber: 1, sectionName: "Open", ratings: [{ ratingSource: "R", postRating: 500 }] },
];

const all = { query: "", rating: "", after: "", before: "" };

test("searches event and section names without changing the source order", () => {
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, query: " ILLINOIS " }).map((event) => event.id), ["1", "3"]);
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, query: "7TH GRADE" }).map((event) => event.id), ["1"]);
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, query: "not found" }), []);
});

test("combines rating and inclusive date filters", () => {
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, rating: "B" }).map((event) => event.id), ["2"]);
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, rating: "R", after: "2025-03-01", before: "2026-11-07" }).map((event) => event.id), ["1", "3"]);
    assert.deepEqual(filterChessTournaments(tournaments, { ...all, rating: "Q", before: "2026-11-06" }), []);
});
