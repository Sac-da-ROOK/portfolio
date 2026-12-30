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
        id: "journal-stem-glossary",
        title: "Making STEM vocabulary searchable",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added a searchable STEM glossary connected to journal articles.",
        problem: "I had useful definitions spread across different journal entries.",
        change: "I added a glossary with definitions and links to related articles.",
        implementation: "I curated terms and article links in a shared data file and added a search interface.",
        solution: "I can help readers find a concept quickly and continue to relevant explanations."
    },
    {
        id: "journal-concept-map",
        title: "Connecting concepts across the journal",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added an interactive map of connected STEM concepts.",
        problem: "I wanted readers to see relationships between subjects instead of finding articles only one at a time.",
        change: "I added selectable concepts with related ideas and supporting articles.",
        implementation: "I reused the glossary's curated concept and article mappings for an accessible interactive explorer.",
        solution: "I can guide readers from one concept to another through explicit connections."
    },
    {
        id: "journal-practice-quizzes",
        title: "Adding practice to journal tutorials",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added optional practice questions to three journal articles.",
        problem: "I had tutorials to read but no quick way to check understanding afterward.",
        change: "I added short multiple-choice quizzes with explanations.",
        implementation: "I wrote questions tied to the loop, Python range, and robotics feedback articles and check answers locally.",
        solution: "I can give readers immediate practice without collecting or storing their answers."
    },
    {
        id: "project-comparison",
        title: "Comparing portfolio projects",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Projects",
        type: "Feature",
        summary: "I added a side-by-side project comparison.",
        problem: "I wanted readers to compare projects without switching repeatedly between their pages.",
        change: "I added two project selectors and comparison cards to the project archive.",
        implementation: "I reuse each project's existing purpose, status, technology, and links.",
        solution: "I can show the differences between selected projects using the same data as the rest of the portfolio."
    },
    {
        id: "osmosis-interactive-model",
        title: "Exploring a model of osmosis",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Biology",
        type: "Feature",
        summary: "I added an illustrative model of water movement across a membrane.",
        problem: "I wanted a way to explore the direction of osmosis without presenting predictions as experimental results.",
        change: "I added sliders for relative inside and outside concentrations and a qualitative prediction.",
        implementation: "I compare the concentrations under explicit ideal-membrane assumptions and describe the model's limitations.",
        solution: "I can demonstrate the concept while clearly separating a simulation from measured evidence."
    },
    {
        id: "journal-code-playground",
        title: "Running small coding examples",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added a browser playground with a Python and JavaScript language slider.",
        problem: "I wanted readers to experiment with code examples without leaving the portfolio.",
        change: "I added an editor, language switch, output, and stop control.",
        implementation: "I run each example in a fresh sandboxed browser worker and host the Python runtime with the site; execution has a time limit and restricted network access.",
        solution: "I can offer small interactive examples without sending code to an external execution service."
    },
    {
        id: "journal-rss-feed",
        title: "Following journal articles with RSS",
        recordedAt: "2026-12-30T11:51:01-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added an RSS feed for published journal articles.",
        problem: "I had no feed-reader option for following new journal entries.",
        change: "I added a feed link to the journal and included feed discovery metadata.",
        implementation: "I generate escaped RSS from published entries and convert their recorded Central Time dates to feed timestamps.",
        solution: "I can let readers follow new journal articles in their preferred RSS reader."
    },
    {
        id: "journal-section-links",
        title: "Sharing links to journal sections",
        recordedAt: "2026-12-30T11:42:24-06:00",
        area: "Lab Journal",
        type: "Feature",
        summary: "I added links to individual sections of journal articles.",
        problem: "I could navigate long articles by section, but I could not easily share a link to a particular part.",
        change: "I added a copy-link control next to each section in the table of contents.",
        implementation: "I use the rendered heading identifiers in URL fragments, open those fragments inside the article pane, and show a copyable URL if clipboard access fails.",
        solution: "I can send readers directly to the section I want to discuss instead of asking them to search the whole article."
    },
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
