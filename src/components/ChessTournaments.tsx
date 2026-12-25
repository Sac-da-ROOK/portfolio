"use client";

import { useEffect, useRef, useState } from "react";
import { US_CHESS_MEMBER_ID, US_CHESS_PROFILE_URL } from "@/lib/chess";
import { filterChessTournaments, type ChessTournament, type ChessTournamentRating } from "@/lib/chess-tournaments";
import styles from "./ChessTournaments.module.css";

type TournamentResponse =
    | { status: "ok"; tournaments: ChessTournament[] }
    | { status: "unavailable"; error: string };

type DateRange = { after: string; before: string; label: string };

const allTime: DateRange = { after: "", before: "", label: "All-time" };
const ratingLabels: Record<string, string> = { R: "Regular", Q: "Quick", B: "Blitz" };

function localDate(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function eventUrl(eventId: string) {
    return `https://ratings.uschess.org/event/${encodeURIComponent(eventId)}`;
}

function PlayerProfile() {
    return (
        <a className={styles.profile} href={US_CHESS_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="View Aarush Srivastava's US Chess profile">
            <span className={styles.player}>Aarush <strong>SRIVASTAVA</strong> <span className={styles.state}>IL</span></span>
            <span className={styles.memberId}>ID: {US_CHESS_MEMBER_ID}</span>
        </a>
    );
}

function Rating({ rating, decimal }: { rating: ChessTournamentRating; decimal: boolean }) {
    const before = decimal && rating.preRatingDecimal !== undefined
        ? rating.preRatingDecimal.toFixed(2)
        : rating.preRating;
    const after = decimal && rating.postRatingDecimal !== undefined
        ? rating.postRatingDecimal.toFixed(2)
        : rating.postRating;
    return (
        <span className={styles.rating} aria-label={`${ratingLabels[rating.ratingSource] ?? rating.ratingSource}: ${before ?? "unrated"} to ${after}${rating.postProvisionalGameCount ? `, provisional after ${rating.postProvisionalGameCount} games` : ""}`}>
            <span className={rating.ratingSource === "B" ? styles.blitz : rating.ratingSource === "Q" ? styles.quick : styles.regular} aria-hidden="true">●</span>
            {" "}{rating.ratingSource} <span className={styles.previous}>{before}</span>
            <span className={styles.previous} aria-hidden="true"> → </span>{after}
            {rating.postProvisionalGameCount !== undefined ? <span> /{rating.postProvisionalGameCount}</span> : null}
        </span>
    );
}

function TournamentDialog({ tournaments, dialogRef }: {
    tournaments: ChessTournament[];
    dialogRef: React.RefObject<HTMLDialogElement | null>;
}) {
    const menuRef = useRef<HTMLDetailsElement>(null);
    const [query, setQuery] = useState("");
    const [rating, setRating] = useState("");
    const [range, setRange] = useState<DateRange>(allTime);
    const [after, setAfter] = useState("");
    const [before, setBefore] = useState("");
    const [dateError, setDateError] = useState("");
    const [decimal, setDecimal] = useState(false);
    const filtered = filterChessTournaments(tournaments, { query, rating, after: range.after, before: range.before });

    function selectRange(next: DateRange) {
        setRange(next);
        setAfter(next.after);
        setBefore(next.before);
        setDateError("");
        if (menuRef.current) menuRef.current.open = false;
    }

    function selectPastYear() {
        const now = new Date();
        const past = new Date(now);
        past.setFullYear(past.getFullYear() - 1);
        selectRange({ after: localDate(past), before: localDate(now), label: "12-months" });
    }

    function confirmRange() {
        if (after && before && after > before) {
            setDateError("The start date must be on or before the end date.");
            return;
        }
        selectRange(after || before ? { after, before, label: "Custom dates" } : allTime);
    }

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="tournaments-title"
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    dialogRef.current?.close();
                }
            }}
        >
            <div className={styles.dialogContent}>
                <header className={styles.header}>
                    <PlayerProfile />
                    <button className={styles.close} type="button" aria-label="Close tournament history" onClick={() => dialogRef.current?.close()}>×</button>
                </header>
                <div className={styles.toolbar}>
                    <h2 id="tournaments-title">Tournaments</h2>
                    <div className={styles.filters}>
                        <input
                            className={styles.control}
                            type="search"
                            aria-label="Search events"
                            placeholder="Search events"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                        />
                        <select className={styles.control} aria-label="Rating system" value={rating} onChange={(event) => setRating(event.target.value)}>
                            <option value="">All Rating Systems</option>
                            <option value="R">Regular</option>
                            <option value="Q">Quick</option>
                            <option value="B">Blitz</option>
                        </select>
                        <details className={styles.dateDetails} ref={menuRef}>
                            <summary className={styles.control} aria-label={`Date range: ${range.label}`}>▦ &nbsp;{range.label} ▾</summary>
                            <div className={styles.dateMenu}>
                                <h3>Date Range</h3>
                                <div className={styles.presets}>
                                    <button type="button" onClick={() => selectRange(allTime)}>All-time</button>
                                    <button type="button" onClick={selectPastYear}>12-months</button>
                                </div>
                                <label>On or after<input type="date" value={after} onChange={(event) => setAfter(event.target.value)} /></label>
                                <label>On or before<input type="date" value={before} onChange={(event) => setBefore(event.target.value)} /></label>
                                {dateError ? <p className={styles.dateError} role="alert">{dateError}</p> : null}
                                <button className={styles.confirm} type="button" onClick={confirmRange}>Confirm</button>
                            </div>
                        </details>
                        <button className={styles.control} type="button" aria-label="Show decimal ratings" aria-pressed={decimal} onClick={() => setDecimal(!decimal)}>0.0</button>
                    </div>
                </div>
                <div className={styles.tableScroll} role="region" aria-label="Tournament results" tabIndex={0}>
                    <table className={styles.table}>
                        <thead>
                            <tr><th scope="col">End Date</th><th scope="col">State</th><th scope="col">Event <span>/ Section</span></th><th scope="col">Rating</th></tr>
                        </thead>
                        <tbody>
                            {filtered.map((tournament) => (
                                <tr key={tournament.id}>
                                    <td className={styles.date}>{tournament.date}</td>
                                    <td>{tournament.state ? <span className={styles.state}>{tournament.state}</span> : "—"}</td>
                                    <td>
                                        <a href={eventUrl(tournament.eventId)} target="_blank" rel="noopener noreferrer">{tournament.name}</a>
                                        <span className={styles.section}> / {tournament.sectionNumber}: {tournament.sectionName}</span>
                                    </td>
                                    <td><div className={styles.ratings}>{tournament.ratings.map((item, index) => <Rating key={`${item.ratingSource}-${index}`} rating={item} decimal={decimal} />)}</div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className={styles.end} role="status">{filtered.length ? "End of results" : "No tournaments match these filters"}<br />({filtered.length} total)</p>
                </div>
            </div>
        </dialog>
    );
}

export default function ChessTournaments() {
    const [result, setResult] = useState<TournamentResponse | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const controller = new AbortController();
        async function loadTournaments() {
            try {
                const response = await fetch("/api/chess-tournaments", { signal: controller.signal, cache: "no-store" });
                const payload = (await response.json()) as TournamentResponse;
                if (!response.ok || payload.status !== "ok") {
                    throw new Error(payload.status === "unavailable" ? payload.error : "Unable to load US Chess tournaments.");
                }
                setResult(payload);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResult({ status: "unavailable", error: error instanceof Error ? error.message : "Unable to load US Chess tournaments." });
                }
            }
        }
        void loadTournaments();
        return () => controller.abort();
    }, []);

    if (!result) return <p className={styles.status} role="status">Loading tournaments...</p>;
    if (result.status === "unavailable") return <p className={styles.status} role="status">Tournament history unavailable: {result.error}</p>;
    if (result.tournaments.length === 0) return <p className={styles.status}>No tournaments found.</p>;

    return (
        <div className={styles.preview}>
            <div className={styles.previewPanel}>
                <div className={styles.previewHeader}>
                    <PlayerProfile />
                    <span className={styles.previewTitle}>Total {result.tournaments.length} tournaments</span>
                </div>
                <ul className={styles.previewList} aria-label="Tournament names">
                    {result.tournaments.map((tournament) => (
                        <li key={tournament.id}><a href={eventUrl(tournament.eventId)} target="_blank" rel="noopener noreferrer">{tournament.name}</a></li>
                    ))}
                </ul>
            </div>
            <button type="button" className={styles.expand} onClick={() => dialogRef.current?.showModal()}>View full tournament history</button>
            <p className="mt-2 text-center text-xs leading-5 text-slate-700">Scroll to browse; click on a tournament for details.</p>
            <TournamentDialog tournaments={result.tournaments} dialogRef={dialogRef} />
        </div>
    );
}
