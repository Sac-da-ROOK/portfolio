export const journalTopics: { id: string; label: string; slugs: Set<string> }[] = [
    {
        id: "competition-preparation",
        label: "Competition Preparation Articles",
        slugs: new Set([
            "how-i-make-a-study-plan",
            "how-i-prepare-for-math-competitions",
            "how-i-prepare-for-a-science-competition",
            "what-happens-before-competition-day",
            "how-i-review-after-a-competition",
        ]),
    },
    {
        id: "science-olympiad",
        label: "Science Olympiad Articles",
        slugs: new Set([
            "how-i-prepare-for-a-science-competition",
            "how-to-turn-a-question-into-an-experiment",
            "what-makes-a-good-science-experiment",
            "what-i-learned-from-keeping-a-science-journal",
        ]),
    },
    {
        id: "chess-strategy",
        label: "Chess Strategy Articles",
        slugs: new Set([
            "how-i-prepare-for-a-chess-tournament",
            "analyzing-my-own-chess-games",
            "building-endgame-confidence",
            "from-board-position-to-a-chess-plan",
        ]),
    },
];
