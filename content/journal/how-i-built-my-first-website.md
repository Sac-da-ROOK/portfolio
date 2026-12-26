---
title: "💻 How I Built My First Website"
description: "A reflection and explanation of how i built my first website based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-21"
time: "20:02"
---
**💻 How I Built My First Website**

A first website connects HTML structure, CSS presentation, and JavaScript behavior.

**How It Works**

Build the content and headings first, then add layout and a specific interaction. This keeps the page useful even if styles or scripts fail.

**Example**

A navigation link can work before JavaScript; a small-screen toggle can be added afterward.

**Common Errors and Limitations**

I used to change many things at once and guess at CSS. Testing after each change, using the console, and checking missing files made debugging manageable.

**Takeaway**

Understanding How I Built My First Website starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**What My First Site Taught Me**

My first build was useful because HTML, CSS, and JavaScript exposed separate kinds of failure. HTML would render structure even without styling. CSS might remove a border but leave the underlying link usable. JavaScript could fail while the content remained readable. Keeping that separation made one change easier to inspect.

I started with a page title, paragraphs, and a navigation link. After opening it locally, I added a stylesheet for font, spacing, and width. Only then did I add a menu action. That order prevented a scripted layout from becoming the only way to understand the content.

**My Repeatable Checklist**

- Add semantic text and link destinations first.
- Use CSS to express layout and visual hierarchy.
- Test the page before adding a JavaScript enhancement.
- Add event handling for one interaction at a time.
- Refresh from the project folder and inspect missing-path errors.
- Check keyboard use, narrow screens, and text zoom.

The main limitation was my own tendency to add several ideas at once. A broken menu and a missing font would produce one confusing page, even if both fixes were easy individually.

**Takeaway**

A first website teaches more reliably when each layer is given a visible purpose. Start simple, verify the source, and add complexity only after the previous layer works.
