import { strict as assert } from "node:assert";
import { test } from "node:test";
import { fetchChessComMatches } from "../src/lib/chesscom-games";

const base = "https://api.chess.com/pub/player/cr7isgoatttt/games";

test("counts all completed archived games and fetches archives serially", async () => {
    const originalFetch = globalThis.fetch;
    const now = new Date();
    const current = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const requests: string[] = [];
    globalThis.fetch = async (input, init) => {
        const url = String(input);
        requests.push(url);
        if (url === `${base}/archives`) return Response.json({ archives: [`${base}/2023/05`, `${base}/${current}`] });
        if (url === `${base}/${current}`) {
            assert.equal(init?.cache, "no-store");
            return Response.json({ games: [{ rated: true }, { rated: false }] });
        }
        return Response.json({ games: [{ rules: "chess960" }] });
    };
    try {
        assert.equal(await fetchChessComMatches(), 3);
        assert.deepEqual(requests, [`${base}/archives`, `${base}/2023/05`, `${base}/${current}`]);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("reports invalid or inaccessible archives instead of returning partial totals", async () => {
    const originalFetch = globalThis.fetch;
    try {
        globalThis.fetch = async () => Response.json({ archives: ["https://example.com/games/2023/05"] });
        await assert.rejects(fetchChessComMatches(), /invalid game archive/);

        globalThis.fetch = async (input) => String(input).endsWith("/archives")
            ? Response.json({ archives: [`${base}/2023/05`] })
            : new Response(null, { status: 503 });
        await assert.rejects(fetchChessComMatches(), /503/);

        globalThis.fetch = async (input) => String(input).endsWith("/archives")
            ? Response.json({ archives: [`${base}/2023/05`] })
            : Response.json({ games: null });
        await assert.rejects(fetchChessComMatches(), /invalid archived games/);
    } finally {
        globalThis.fetch = originalFetch;
    }
});
