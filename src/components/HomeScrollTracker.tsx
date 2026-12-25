"use client";

import { useEffect } from "react";
import { HOME_SCROLL_POSITION_KEY, HOME_SCROLL_RESTORE_KEY } from "@/lib/home-scroll";

export default function HomeScrollTracker() {
    useEffect(() => {
        const storage = window.sessionStorage;
        if (storage.getItem(HOME_SCROLL_RESTORE_KEY) === "true") {
            storage.removeItem(HOME_SCROLL_RESTORE_KEY);
            const storedPosition = storage.getItem(HOME_SCROLL_POSITION_KEY);
            const position = storedPosition === null ? 0 : Number(storedPosition);
            window.scrollTo({ top: Number.isFinite(position) && position >= 0 ? position : 0, behavior: "instant" });
        }

        const savePosition = () => {
            if (window.location.pathname === "/") {
                storage.setItem(HOME_SCROLL_POSITION_KEY, String(window.scrollY));
            }
        };
        savePosition();
        window.addEventListener("scroll", savePosition, { passive: true });
        return () => window.removeEventListener("scroll", savePosition);
    }, []);

    return null;
}
