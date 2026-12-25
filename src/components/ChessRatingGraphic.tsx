"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useChessRating } from "@/hooks/useChessRating";
import { chessGraphicPieces as pieces } from "@/lib/chess-graphic";
import styles from "./ChessRatingGraphic.module.css";

type Position = { x: number; y: number };

const startingPositions = () => pieces.map(({ x, y }) => ({ x, y }));
const clamp = (value: number) => Math.min(100, Math.max(0, value));

function ChessGraphic({ label, children, errorMessage, className }: { label: string; children: ReactNode; errorMessage?: string; className?: string }) {
    const instructionsId = useId();
    const [positions, setPositions] = useState<Position[]>(startingPositions);
    const [dragging, setDragging] = useState<number | null>(null);
    const [announcement, setAnnouncement] = useState("");
    const areaRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ index: number; pointerId: number; offsetX: number; offsetY: number } | null>(null);

    const updatePosition = (index: number, x: number, y: number) => {
        setPositions((current) => current.map((position, pieceIndex) =>
            pieceIndex === index ? { x: clamp(x), y: clamp(y) } : position
        ));
    };

    const startDrag = (event: PointerEvent<HTMLButtonElement>, index: number) => {
        if (event.button !== 0) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        dragRef.current = {
            index,
            pointerId: event.pointerId,
            offsetX: event.clientX - (bounds.left + bounds.width / 2),
            offsetY: event.clientY - (bounds.top + bounds.height / 2),
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(index);
    };

    const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
        const drag = dragRef.current;
        const area = areaRef.current;
        if (!drag || drag.pointerId !== event.pointerId || !area) return;
        const bounds = area.getBoundingClientRect();
        updatePosition(drag.index,
            ((event.clientX - drag.offsetX - bounds.left) / bounds.width) * 100,
            ((event.clientY - drag.offsetY - bounds.top) / bounds.height) * 100
        );
    };

    const endDrag = (event: PointerEvent<HTMLButtonElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        setAnnouncement(`${pieces[drag.index].name} moved.`);
        dragRef.current = null;
        setDragging(null);
    };

    const moveWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const directions: Record<string, Position> = {
            ArrowLeft: { x: -1, y: 0 },
            ArrowRight: { x: 1, y: 0 },
            ArrowUp: { x: 0, y: -1 },
            ArrowDown: { x: 0, y: 1 },
        };
        const direction = directions[event.key];
        if (!direction) return;
        event.preventDefault();
        const step = event.shiftKey ? 10 : 4;
        updatePosition(index, positions[index].x + direction.x * step, positions[index].y + direction.y * step);
        setAnnouncement(`${pieces[index].name} moved.`);
    };

    return (
        <div className="mt-4">
            <div ref={areaRef} className={`${styles.graphic} ${className ?? ""}`} role="group" aria-label={label}>
                <div className={styles.halo} aria-hidden="true" />
                {children}
                {pieces.map((piece, index) => (
                    <button
                        key={piece.name}
                        type="button"
                        aria-label={`Move ${piece.name}`}
                        aria-describedby={instructionsId}
                        onPointerDown={(event) => startDrag(event, index)}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        onLostPointerCapture={endDrag}
                        onKeyDown={(event) => moveWithKeyboard(event, index)}
                        className={`${styles.piece} ${dragging === index ? styles.dragging : ""}`}
                        style={{
                            left: `clamp(22px, ${positions[index].x}%, calc(100% - 22px))`,
                            top: `clamp(22px, ${positions[index].y}%, calc(100% - 22px))`,
                        }}
                    >
                        <span className={styles.floating} style={{ animationDelay: `${index * -0.5}s` }} aria-hidden="true">
                            {piece.symbol}
                        </span>
                    </button>
                ))}
            </div>
            {errorMessage ? <p className="mt-2 text-xs text-slate-700">{errorMessage}</p> : null}
            <p className="sr-only" aria-live="polite">{announcement}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
                <p id={instructionsId} className="text-xs leading-4 text-slate-700">
                    Drag pieces or select a piece and use arrow keys.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setPositions(startingPositions());
                        setAnnouncement("Chess pieces reset.");
                    }}
                    className="min-h-11 shrink-0 rounded-full border border-teal-800/30 bg-white px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}

export default function ChessRatingGraphic() {
    const { data, error, isLoading } = useChessRating();

    return (
        <ChessGraphic
            label="Interactive US Chess rating"
            errorMessage={!isLoading && data?.status !== "ok" ? error ?? "Latest regular rating unavailable." : undefined}
        >
            <div className={styles.rating} aria-live="polite">
                <p className={styles.label}>US Chess Federation rating</p>
                {isLoading ? (
                    <p className={styles.status}>Loading rating...</p>
                ) : data?.status === "ok" ? (
                    <p className={styles.number}>{data.rating}</p>
                ) : (
                    <p className={styles.status}>Rating unavailable</p>
                )}
            </div>
        </ChessGraphic>
    );
}

export function ChessProfileGraphic({ href }: { href: string }) {
    return (
        <ChessGraphic label="Interactive US Chess profile">
            <a href={href} target="_blank" rel="noopener noreferrer" className={`${styles.rating} ${styles.profileLink} ${styles.profileText}`}>
                See my profile
            </a>
        </ChessGraphic>
    );
}

export function ChessSelectedGamesGraphic({ children }: { children: ReactNode }) {
    return (
        <ChessGraphic label="Interactive selected games graphic" className={styles.selectedGames}>
            {children}
        </ChessGraphic>
    );
}
