const ARCHIVES_URL = "https://api.chess.com/pub/player/cr7isgoatttt/games/archives";
const ARCHIVE_PATTERN = /^https:\/\/api\.chess\.com\/pub\/player\/cr7isgoatttt\/games\/(\d{4})\/(0[1-9]|1[0-2])$/;
const HEADERS = {
    "User-Agent": "aarushsrivastava.me chess rating tracker",
    Accept: "application/json",
};

async function fetchJson(url: string, current: boolean): Promise<unknown> {
    const response = await fetch(url, {
        headers: HEADERS,
        ...(current ? { cache: "no-store" as const } : { next: { revalidate: 43200 } }),
    });
    if (!response.ok) throw new Error(`Chess.com API returned ${response.status}.`);
    return response.json();
}

export async function fetchChessComMatches(): Promise<number> {
    const index = await fetchJson(ARCHIVES_URL, true);
    if (!index || typeof index !== "object" || !("archives" in index) || !Array.isArray(index.archives)) {
        throw new Error("Chess.com returned an invalid game archive index.");
    }

    const now = new Date();
    const currentMonth = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const seen = new Set<string>();
    let total = 0;
    for (const archive of index.archives) {
        if (typeof archive !== "string" || !ARCHIVE_PATTERN.test(archive) || seen.has(archive)) {
            throw new Error("Chess.com returned an invalid game archive.");
        }
        seen.add(archive);
        const month = await fetchJson(archive, archive.endsWith(currentMonth));
        if (!month || typeof month !== "object" || !("games" in month) || !Array.isArray(month.games)) {
            throw new Error("Chess.com returned invalid archived games.");
        }
        total += month.games.length;
    }
    return total;
}
