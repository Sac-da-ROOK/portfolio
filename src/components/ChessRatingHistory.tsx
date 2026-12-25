"use client";

import { useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ChessHistoryPoint, ChessRatingSource } from "@/lib/chess-history";

type HistoryResponse =
    | { status: "ok"; points: ChessHistoryPoint[] }
    | { status: "unavailable"; error: string };

const series: Array<{ key: ChessRatingSource; label: string; color: string }> = [
    { key: "R", label: "Regular", color: "#078de2" },
    { key: "Q", label: "Quick", color: "#38bdf8" },
    { key: "B", label: "Blitz", color: "#ffda18" },
];

const WIDTH = 360;
const HEIGHT = 210;
const LEFT = 5;
const RIGHT = 320;
const TOP = 6;
const BOTTOM = 184;

function monthNumber(date: string) {
    const [year, value] = date.split("-").map(Number);
    return year * 12 + value - 1;
}

function dateLabel(date: string) {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
        .format(new Date(`${date}T00:00:00Z`));
}

function describePoint(point: ChessHistoryPoint) {
    return `${dateLabel(point.date)}: ${series
        .filter(({ key }) => point.ratings[key] !== undefined)
        .map(({ key, label }) => `${label} ${point.ratings[key]}`)
        .join(", ")}`;
}

function RatingChart({ points }: { points: ChessHistoryPoint[] }) {
    const [active, setActive] = useState<number | null>(null);
    const { x, y, yTicks, xTicks } = useMemo(() => {
        const values = points.flatMap((point) => Object.values(point.ratings));
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const interval = [200, 500, 1000, 2000, 5000].find((step) => (maxValue - minValue) / step <= 5) ?? 10000;
        const min = Math.max(0, Math.floor(minValue / interval) * interval);
        const max = Math.max(min + interval, Math.ceil(maxValue / interval) * interval);
        const firstMonth = monthNumber(points[0].date);
        const lastMonth = monthNumber(points[points.length - 1].date);
        const monthSpan = lastMonth - firstMonth;
        const firstDate = Date.parse(`${points[0].date}T00:00:00Z`);
        const lastDate = Date.parse(`${points[points.length - 1].date}T00:00:00Z`);
        const xPosition = (date: number) => lastDate === firstDate
            ? (LEFT + RIGHT) / 2
            : LEFT + ((date - firstDate) / (lastDate - firstDate)) * (RIGHT - LEFT);
        const yPosition = (rating: number) => BOTTOM - ((rating - min) / (max - min)) * (BOTTOM - TOP);
        const ticks = Array.from({ length: Math.round((max - min) / interval) + 1 }, (_, index) => min + index * interval);
        const monthStep = monthSpan > 72 ? 12 : monthSpan > 48 ? 6 : 4;
        const dates: Array<{ date: number; label: string }> = [];
        for (let month = Math.ceil(firstMonth / monthStep) * monthStep; month <= lastMonth; month += monthStep) {
            const monthOfYear = month % 12;
            const date = Date.UTC(Math.floor(month / 12), monthOfYear, 1);
            if (date >= firstDate && date <= lastDate) {
                dates.push({
                    date,
                    label: monthOfYear === 0
                        ? String(Math.floor(month / 12))
                        : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][monthOfYear],
                });
            }
        }
        if (dates.length === 0) dates.push({ date: firstDate, label: dateLabel(points[0].date) });
        return { x: xPosition, y: yPosition, yTicks: ticks, xTicks: dates };
    }, [points]);

    const choosePoint = (event: PointerEvent<SVGSVGElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const pointerX = ((event.clientX - bounds.left) / bounds.width) * WIDTH;
        let closest = 0;
        for (let index = 1; index < points.length; index += 1) {
            if (Math.abs(x(Date.parse(`${points[index].date}T00:00:00Z`)) - pointerX) < Math.abs(x(Date.parse(`${points[closest].date}T00:00:00Z`)) - pointerX)) {
                closest = index;
            }
        }
        setActive(closest);
    };

    const moveSelection = (event: KeyboardEvent<SVGSVGElement>) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        setActive((current) => {
            if (event.key === "Home") return 0;
            if (event.key === "End") return points.length - 1;
            const direction = event.key === "ArrowRight" ? 1 : -1;
            return Math.max(0, Math.min(points.length - 1, (current ?? points.length - 1) + direction));
        });
    };

    const selected = active === null ? null : points[active];
    const selectedX = selected ? x(Date.parse(`${selected.date}T00:00:00Z`)) : 0;
    const selectedValues = selected
        ? series.filter(({ key }) => selected.ratings[key] !== undefined)
            .sort((a, b) => selected.ratings[b.key]! - selected.ratings[a.key]!)
        : [];
    const tipOnLeft = selectedX > WIDTH * 0.55;

    return (
        <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-600 bg-[#16191b]">
            <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                className="block h-auto w-full touch-pan-y"
                role="slider"
                aria-label="US Chess rating history. Use left and right arrow keys to explore."
                aria-valuemin={1}
                aria-valuemax={points.length}
                aria-valuenow={(active ?? points.length - 1) + 1}
                aria-valuetext={describePoint(points[active ?? points.length - 1])}
                tabIndex={0}
                onPointerMove={choosePoint}
                onPointerDown={choosePoint}
                onPointerLeave={(event) => {
                    if (event.pointerType !== "touch") setActive(null);
                }}
                onFocus={() => setActive((current) => current ?? points.length - 1)}
                onBlur={() => setActive(null)}
                onKeyDown={moveSelection}
            >
                {yTicks.map((tick) => (
                    <g key={tick}>
                        <line x1={LEFT} x2={RIGHT} y1={y(tick)} y2={y(tick)} stroke="#353a3d" strokeWidth="0.7" />
                        <text x={RIGHT + 6} y={y(tick)} dy="0.32em" fill="#e2e8f0" fontSize="13">
                            {tick.toLocaleString("en-US")}
                        </text>
                    </g>
                ))}
                {xTicks.map((tick) => (
                    <g key={tick.date}>
                        <line x1={x(tick.date)} x2={x(tick.date)} y1={TOP} y2={BOTTOM} stroke="#303538" strokeWidth="0.7" />
                        <text x={x(tick.date)} y={HEIGHT - 8} textAnchor="middle" fill="#cbd5e1" fontSize="12">
                            {tick.label}
                        </text>
                    </g>
                ))}
                <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOTTOM - TOP} fill="none" stroke="#42484b" strokeWidth="0.8" rx="3" />
                {series.map(({ key, color }) => {
                    const values = points.filter((point) => point.ratings[key] !== undefined);
                    return (
                        <g key={key}>
                            <polyline
                                points={values.map((point) => `${x(Date.parse(`${point.date}T00:00:00Z`))},${y(point.ratings[key]!)}`).join(" ")}
                                fill="none"
                                stroke="#737b80"
                                strokeOpacity="0.65"
                                strokeWidth="0.8"
                            />
                            {values.map((point) => (
                                <circle key={point.date} cx={x(Date.parse(`${point.date}T00:00:00Z`))} cy={y(point.ratings[key]!)} r="2.7" fill={color} />
                            ))}
                        </g>
                    );
                })}
                {selected ? (
                    <g>
                        <line x1={selectedX} x2={selectedX} y1={TOP} y2={BOTTOM} stroke="#078de2" strokeWidth="1" opacity="0.75" />
                        {selectedValues.map(({ key, color }) => (
                            <g key={key}>
                                <circle cx={selectedX} cy={y(selected.ratings[key]!)} r="7" fill={color} opacity="0.35" />
                                <circle cx={selectedX} cy={y(selected.ratings[key]!)} r="3.2" fill={color} />
                            </g>
                        ))}
                    </g>
                ) : null}
            </svg>
            {selected ? (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 z-10 rounded bg-[#202427] px-2 py-1.5 text-[11px] leading-4 text-slate-100 shadow-lg"
                    style={tipOnLeft
                        ? { right: `${100 - (selectedX / WIDTH) * 100 + 2}%` }
                        : { left: `${(selectedX / WIDTH) * 100 + 2}%` }}
                >
                    <p className="whitespace-nowrap">{dateLabel(selected.date)}</p>
                    {selectedValues.map(({ key, color }) => (
                        <p key={key} className="whitespace-nowrap">
                            <span style={{ color }}>●</span> {key} <strong>{selected.ratings[key]}</strong>
                        </p>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

export default function ChessRatingHistory() {
    const [result, setResult] = useState<HistoryResponse | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        async function loadHistory() {
            try {
                const response = await fetch("/api/chess-rating-history", { signal: controller.signal, cache: "no-store" });
                const payload = (await response.json()) as HistoryResponse;
                if (!response.ok || payload.status !== "ok") {
                    throw new Error(payload.status === "unavailable" ? payload.error : "Unable to load US Chess rating history.");
                }
                setResult(payload);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResult({ status: "unavailable", error: error instanceof Error ? error.message : "Unable to load US Chess rating history." });
                }
            }
        }
        void loadHistory();
        return () => controller.abort();
    }, []);

    if (!result) return <p className="mt-4 text-sm text-slate-700" role="status">Loading rating history...</p>;
    if (result.status === "unavailable") return <p className="mt-4 text-sm text-slate-700" role="status">Rating history unavailable: {result.error}</p>;
    if (result.points.length === 0) return <p className="mt-4 text-sm text-slate-700">No rated events found.</p>;

    return (
        <>
            <RatingChart points={result.points} />
            <p className="mt-2 text-xs leading-5 text-slate-700">R: Regular · Q: Quick · B: Blitz. Hover, tap, or use arrow keys to explore.</p>
        </>
    );
}
