export async function journalRedis<T>(...command: (string | number)[]): Promise<T> {
    const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (!url || !token) throw new Error("Journal storage is not configured.");

    const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(command),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Journal storage request failed (${response.status}).`);
    const payload: { result?: T; error?: string } = await response.json();
    if (payload.error || payload.result === undefined) throw new Error("Journal storage request failed.");
    return payload.result;
}
