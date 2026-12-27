import type { JournalEntry } from "@/lib/journal";

export type LibraryItem = {
    id: string;
    title: string;
    description: string;
    subject: string;
    articleType: string;
    collection: "Original Work" | "Learning Notes";
    date?: string;
    time?: string;
    href: string;
    entry?: JournalEntry;
};

const subjects: Record<string, string> = {
    "Competitions & STEM Journey": "Learning",
    Chess: "Chess",
    "Chess + STEM": "Chess",
    "AI & Emerging Technology": "Computing",
    "AI & Learning": "Computing",
    "Coding & Computer Science": "Computing",
    "Computer Science": "Computing",
    Science: "Science",
    "Robotics & Engineering": "Robotics",
    Robotics: "Robotics",
    Projects: "Computing",
    "Learning, School & Student Life": "Learning",
};

const subjectOverrides: Record<string, string> = {
    "can-different-types-of-soil-change-plant-growth": "Biology",
    "how-does-soil-affect-plant-growth": "Biology",
    "can-an-ecosystem-recover-after-a-major-change": "Biology",
    "how-do-food-webs-compare-with-food-chains": "Biology",
    "predator-vs-prey-a-balance-of-nature": "Biology",
    "what-happens-when-one-species-disappears": "Biology",
    "why-is-biodiversity-important": "Biology",
    "why-are-there-only-a-few-trophic-levels": "Biology",
    "the-mathematics-hidden-inside-chess": "Mathematics",
    "how-to-turn-a-question-into-an-experiment": "Research",
    "what-makes-a-good-science-experiment": "Research",
    "correlation-vs-causation": "Research",
    "why-scientists-need-control-groups": "Research",
};

const tutorials = new Set([
    "understanding-without-the-confusion",
    "what-actually-happens-inside-a-loop",
    "what-does-actually-do",
    "why-range-is-so-useful",
    "for-loops-vs-while-loops",
]);

const articleTypeOverrides: Record<string, string> = {
    "can-different-types-of-soil-change-plant-growth": "Experiment design",
    "how-to-turn-a-question-into-an-experiment": "Experiment design",
    "correlation-vs-causation": "Concept explanation",
};

export const originalReports: LibraryItem[] = [
    {
        id: "report-mathsprint",
        title: "MathSprint Arena: Reset and Scoring Tests",
        description: "Compare a reset failure with a locally patched snapshot, and examine scoring, timer and input checks.",
        subject: "Computing",
        articleType: "Test report",
        collection: "Original Work",
        date: "2026-12-27",
        href: "/projects/mathsprint#test-report",
    },
    {
        id: "report-omnimath",
        title: "OmniMath: Question and Answer Tests",
        description: "Review 25 independently calculated samples and an observed decimal-validation failure.",
        subject: "Mathematics",
        articleType: "Test report",
        collection: "Original Work",
        date: "2026-12-27",
        href: "/projects/omnimath#test-report",
    },
    {
        id: "report-ultimatetype",
        title: "UltimateType: Typing Metric Tests",
        description: "Trace startup and typing-metric checks against independently calculated expectations.",
        subject: "Computing",
        articleType: "Test report",
        collection: "Original Work",
        date: "2026-12-27",
        href: "/projects/ultimatetype#test-report",
    },
];

export const curatedIds = [
    "report-mathsprint",
    "what-actually-happens-inside-a-loop",
    "correlation-vs-causation",
];

const related: Record<string, string[]> = {
    "what-actually-happens-inside-a-loop": ["what-does-actually-do", "why-range-is-so-useful"],
    "what-does-actually-do": ["what-actually-happens-inside-a-loop"],
    "why-range-is-so-useful": ["what-actually-happens-inside-a-loop"],
    "how-to-turn-a-question-into-an-experiment": ["can-different-types-of-soil-change-plant-growth", "correlation-vs-causation"],
    "can-different-types-of-soil-change-plant-growth": ["how-to-turn-a-question-into-an-experiment", "correlation-vs-causation"],
    "correlation-vs-causation": ["how-to-turn-a-question-into-an-experiment", "can-different-types-of-soil-change-plant-growth"],
};

export function getRelatedJournalEntries(entry: JournalEntry, entries: JournalEntry[]) {
    return (related[entry.slug] ?? [])
        .map((slug) => entries.find((candidate) => candidate.slug === slug))
        .filter((candidate): candidate is JournalEntry => Boolean(candidate));
}

function getPreview(entry: JournalEntry) {
    if (!/^a reflection and explanation of /i.test(entry.description)) return entry.description;
    const paragraph = (entry.content ?? "").split(/\n\s*\n/).find((block) => {
        const text = block.trim();
        return text.length >= 45 && !/^(?:#|```|!\[|\||[-*] )/.test(text) && !/^\*\*[^*\n]+\*\*$/.test(text);
    });
    if (!paragraph) return entry.description;
    const text = paragraph
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*`]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    return text.length > 220 ? `${text.slice(0, 217).replace(/\s+\S*$/, "")}…` : text;
}

export function toLibraryItem(entry: JournalEntry): LibraryItem {
    return {
        id: entry.slug,
        title: entry.title,
        description: getPreview(entry),
        subject: subjectOverrides[entry.slug] ?? subjects[entry.category] ?? "General",
        articleType: articleTypeOverrides[entry.slug] ?? (tutorials.has(entry.slug) ? "Technical tutorial" : "Learning note"),
        collection: "Learning Notes",
        date: entry.date,
        time: entry.time,
        href: `/lab-journal/${entry.slug}`,
        entry,
    };
}
