export type ReleaseNote = {
    id: string;
    title: string;
    recordedAt: string;
    area: string;
    type: string;
    summary: string;
    problem: string;
    change: string;
    implementation: string;
    solution: string;
};

export const releaseNotes: ReleaseNote[] = [
    {
        id: "introducing-release-notes",
        title: "Introducing release notes",
        recordedAt: "2026-12-30T10:29:00-06:00",
        area: "Portfolio",
        type: "Feature",
        summary: "I added a searchable release-notes archive, beginning with this entry as a real example.",
        problem: "I did not have a dedicated place to explain what changed in my portfolio or why.",
        change: "I added release notes to the portfolio and linked them from the site footer and journal archive.",
        implementation: "I organized each entry by problem, change, implementation, and solution, and added search, filters, date sorting, and pagination inspired by my Lab Journal library.",
        solution: "I can now document future changes in one searchable place. This entry is the first example of the format, not a fictional release."
    }
];

export type ReleaseNoteFilters = {
    query: string;
    area: string;
    type: string;
    sort: "newest" | "oldest" | "area";
};

export function filterReleaseNotes(notes: ReleaseNote[], filters: ReleaseNoteFilters): ReleaseNote[] {
    const query = filters.query.trim().toLowerCase();
    return notes.filter((note) => {
        const text = [note.title, note.area, note.type, note.summary, note.problem, note.change, note.implementation, note.solution].join(" ").toLowerCase();
        return (filters.area === "All" || note.area === filters.area)
            && (filters.type === "All" || note.type === filters.type)
            && text.includes(query);
    }).sort((a, b) => {
        if (filters.sort === "area") {
            const areaOrder = a.area.localeCompare(b.area);
            if (areaOrder) return areaOrder;
        }
        const dateOrder = Date.parse(b.recordedAt) - Date.parse(a.recordedAt);
        return (filters.sort === "oldest" ? -dateOrder : dateOrder) || a.title.localeCompare(b.title);
    });
}
