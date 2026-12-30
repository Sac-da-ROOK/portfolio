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
        id: "journal-reading-progress",
        title: "Showing progress through journal articles",
        recordedAt: "2026-12-30T11:28:45-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added a reading-progress indicator to journal articles.",
        problem: "I could not easily tell how far I had scrolled through an article's text in the journal reader.",
        change: "I added a percentage and progress bar above the article text.",
        implementation: "I measure the article's own scrollable pane, update the indicator as it scrolls or resizes, and expose its value to assistive technology.",
        solution: "I can see my position in the text without confusing it with the surrounding page, media, or comments."
    },
    {
        id: "release-notes-page-navigation",
        title: "Making release-note pages easier to navigate",
        recordedAt: "2026-12-30T11:17:42-06:00",
        area: "Portfolio",
        type: "Update",
        summary: "I made release-note pagination easier to find and aligned it with the Lab Journal.",
        problem: "My release-note page navigation was hidden while the archive was small, so readers could not see its page structure.",
        change: "I made the current page and navigation controls visible whenever release notes match.",
        implementation: "I used the journal's twelve-entry page size and matching Previous, page count, and Next controls while keeping unavailable buttons disabled.",
        solution: "I can show the real page count now and let readers move between pages as the release-note archive grows."
    },
    {
        id: "journal-saved-articles-guide",
        title: "Showing readers how to find saved articles",
        recordedAt: "2026-12-30T11:05:27-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added an illustrated guide that appears after saving a journal article.",
        problem: "I realized readers might save an article without knowing where to find their reading list later.",
        change: "I added a popup with screenshots, clear steps, a direct link to saved articles, and a don't-show-again option.",
        implementation: "I show an accessible dialog only after a successful save, use screenshots of the journal controls, and keep the optional dismissal preference in browser storage.",
        solution: "I made the saved-article filter easier to discover while letting readers hide the guide on their own browser."
    },
    {
        id: "journal-saved-reading-list",
        title: "Saving journal articles for later",
        recordedAt: "2026-12-30T10:58:32-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added a device-local reading list for journal articles.",
        problem: "I could search and select articles in the journal, but those selections did not provide a persistent reading list for a later visit.",
        change: "I added save and remove controls to article pages and archive cards, plus a saved-only filter in the library.",
        implementation: "I store article slugs in browser local storage, keep the controls synchronized, and show an explicit message when saved data or storage cannot be accessed.",
        solution: "I can return to saved journal articles on the same browser and device without an account; clearing browser data can remove the list."
    },
    {
        id: "journal-table-of-contents",
        title: "Navigating journal articles by section",
        recordedAt: "2026-12-30T10:52:00-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added a table of contents to journal articles with multiple sections.",
        problem: "My longer journal articles were difficult to navigate inside the article reader without scrolling through each section.",
        change: "I added a collapsible table of contents that lets readers jump directly to an article section.",
        implementation: "I collect section headings while rendering each article, then use accessible buttons to scroll the article pane and focus the selected heading, respecting reduced-motion preferences.",
        solution: "I made multi-section articles easier to explore on desktop and mobile while leaving articles without enough headings uncluttered."
    },
    {
        id: "documenting-journal-search",
        title: "Making the Lab Journal easier to explore",
        recordedAt: "2026-12-30T10:39:00-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added this retrospective example to explain the earlier searchable Lab Journal library work.",
        problem: "My growing journal archive made specific articles and completed project test reports harder to find among general learning notes.",
        change: "I organized the library by subject, article type, and collection, and added curated starting points and links between related articles.",
        implementation: "I added full-text search, combined filters, date and subject sorting, and pagination; I also linked completed project test reports separately from learning notes.",
        solution: "I can now guide readers toward relevant articles or original test reports without asking them to scroll through the entire archive. I recorded this note retrospectively; its timestamp is not the original deployment time."
    },
    {
        id: "documenting-portfolio-history",
        title: "Documenting the story behind release notes",
        recordedAt: "2026-12-30T10:39:00-06:00",
        area: "Lab Journal",
        type: "Update",
        summary: "I added a detailed journal article, a retrospective search example, and a streamlined archive header.",
        problem: "My release notes needed a concrete example of earlier work and a fuller explanation of how they preserve my portfolio's history; the journal archive header also needed a cleaner layout.",
        change: "I wrote an article about documenting my work, added a retrospective entry about journal search, and refined the archive header while keeping the Back to Lab Journal Home link.",
        implementation: "I used the existing journal publishing format and release-note structure, and adjusted the header's responsive grid and button layout.",
        solution: "I can show both a concise record of a real change and a detailed reflection on why that record matters, while keeping the archive navigation easier to read."
    },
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
