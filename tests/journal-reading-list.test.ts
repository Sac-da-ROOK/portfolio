import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parseReadingList } from "../src/hooks/useJournalReadingList";

test("reads versioned saved article slugs and removes duplicates", () => {
    assert.deepEqual(parseReadingList(null), []);
    assert.deepEqual(parseReadingList('{"version":1,"slugs":["first","second","first"]}'), ["first", "second"]);
});

test("rejects malformed or unrecognized saved data rather than replacing it", () => {
    assert.throws(() => parseReadingList("{"));
    assert.throws(() => parseReadingList('{"version":2,"slugs":["first"]}'));
    assert.throws(() => parseReadingList('{"version":1,"slugs":["first",4]}'));
    assert.throws(() => parseReadingList('{"version":1,"slugs":[""]}'));
});
