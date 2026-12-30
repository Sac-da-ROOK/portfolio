import { strict as assert } from "node:assert";
import { test } from "node:test";
import { renderJournalMarkdown, renderMarkdownToHtml, type JournalEntry } from "../src/lib/journal";
import { curatedIds, getRelatedJournalEntries, originalReports, toLibraryItem } from "../src/lib/journal-library";
import { getPublishedJournalEntries } from "../src/lib/journal-data";
import { getArticleReadingProgress } from "../src/lib/journal-reader";

function entry(slug: string, category = "Science"): JournalEntry {
    return { id: slug, slug, title: slug, category, description: "Description", format: "Article", accent: "", notes: [] };
}

test("calculates article scroll progress and handles short content and overscroll", () => {
    assert.equal(getArticleReadingProgress(0, 1000, 500), 0);
    assert.equal(getArticleReadingProgress(250, 1000, 500), 50);
    assert.equal(getArticleReadingProgress(500, 1000, 500), 100);
    assert.equal(getArticleReadingProgress(-10, 1000, 500), 0);
    assert.equal(getArticleReadingProgress(550, 1000, 500), 100);
    assert.equal(getArticleReadingProgress(0, 400, 500), 100);
});

test("classifies learning notes conservatively and links original reports to their evidence", () => {
    const hypothetical = toLibraryItem(entry("can-different-types-of-soil-change-plant-growth"));
    assert.equal(hypothetical.collection, "Learning Notes");
    assert.equal(hypothetical.subject, "Biology");
    assert.equal(hypothetical.articleType, "Experiment design");
    assert.equal(toLibraryItem(entry("unclassified")).articleType, "Learning note");
    const generic = { ...entry("debugging"), description: "A reflection and explanation of debugging.", content: "**Debugging**\n\nReproduce the failure, compare the result with expectations, and change one variable at a time." };
    assert.match(toLibraryItem(generic).description, /^Reproduce the failure/);
    assert.ok(originalReports.every((report) => report.collection === "Original Work" && report.href.endsWith("#test-report")));
});

test("related reading contains only explicitly linked published entries", () => {
    const current = entry("what-actually-happens-inside-a-loop");
    const related = entry("why-range-is-so-useful");
    assert.deepEqual(getRelatedJournalEntries(current, [current, entry("unrelated"), related]).map((item) => item.slug), [related.slug]);
    assert.deepEqual(getRelatedJournalEntries(entry("unrelated"), [current, related]), []);
});

test("curated articles and deliberate links resolve to published entries", async () => {
    const entries = await getPublishedJournalEntries({ strict: true });
    const ids = new Set([...originalReports.map((report) => report.id), ...entries.map((item) => item.slug)]);
    assert.ok(curatedIds.every((id) => ids.has(id)));
    const loop = entries.find((item) => item.slug === "what-actually-happens-inside-a-loop");
    assert.ok(loop);
    assert.deepEqual(getRelatedJournalEntries(loop, entries).map((item) => item.slug), ["what-does-actually-do", "why-range-is-so-useful"]);
});

test("preserves code, tables, links and images in printable Markdown", () => {
    const html = renderMarkdownToHtml("```python\nx = 1\n\nprint(x)\n```\n\n| Value | Result |\n| --- | --- |\n| `x` | 1 |\n\n[Source](https://example.com)\n\n![Chart](/chart.png)");
    assert.match(html, /<pre><code>x = 1\n\nprint\(x\)<\/code><\/pre>/);
    assert.match(html, /<table>.*<th scope="col">Value<\/th>.*<td><code>x<\/code><\/td>/);
    assert.match(html, /href="https:\/\/example.com"/);
    assert.match(html, /alt="Chart" src="\/chart.png"/);
});

test("collects navigable headings in render order without including code or the article title", () => {
    const { html, headings } = renderJournalMarkdown("# Title\n\n## **First** section\n\n```text\n## Not a heading\n```\n\n### `Detail`\n\n## First section");
    assert.deepEqual(headings, [
        { id: "journal-section-1", title: "First section", level: 2 },
        { id: "journal-section-2", title: "Detail", level: 3 },
        { id: "journal-section-3", title: "First section", level: 2 },
    ]);
    assert.match(html, /<h2 id="journal-section-1" tabindex="-1"><strong>First<\/strong> section<\/h2>/);
    assert.match(html, /<h3 id="journal-section-2" tabindex="-1"><code>Detail<\/code><\/h3>/);
    assert.match(html, /<pre><code>## Not a heading<\/code><\/pre>/);
});
