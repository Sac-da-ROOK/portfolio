import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filterReleaseNotes, type ReleaseNote } from "../src/lib/release-notes";

const notes: ReleaseNote[] = [
    { id: "first", title: "Search", recordedAt: "2026-12-30T10:28:00-06:00", area: "Journal", type: "Feature", summary: "Find articles", problem: "Buried work", change: "I added search", implementation: "I indexed content", solution: "I can find work" },
    { id: "second", title: "Fix", recordedAt: "2026-12-30T11:28:00-06:00", area: "Portfolio", type: "Fix", summary: "Improved navigation", problem: "A link failed", change: "I corrected it", implementation: "I changed the route", solution: "I can navigate" }
];

test("searches full entries and combines area and type filters", () => {
    const base = { query: " indexed ", area: "Journal", type: "Feature", sort: "newest" as const };
    assert.deepEqual(filterReleaseNotes(notes, base).map((note) => note.id), ["first"]);
    assert.deepEqual(filterReleaseNotes(notes, { ...base, type: "Fix" }), []);
});

test("sorts dates and areas without mutating the source", () => {
    const base = { query: "", area: "All", type: "All", sort: "newest" as const };
    assert.deepEqual(filterReleaseNotes(notes, base).map((note) => note.id), ["second", "first"]);
    assert.deepEqual(filterReleaseNotes(notes, { ...base, sort: "oldest" }).map((note) => note.id), ["first", "second"]);
    assert.deepEqual(filterReleaseNotes(notes, { ...base, sort: "area" }).map((note) => note.id), ["first", "second"]);
    assert.deepEqual(notes.map((note) => note.id), ["first", "second"]);
});
