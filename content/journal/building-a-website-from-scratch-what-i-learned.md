---
title: "💻 Building a Website From Scratch: What I Learned"
description: "A reflection and explanation of building a website from scratch: what i learned based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-28"
time: "15:37"
---
**💻 Building a Website From Scratch: What I Learned**

HTML gives a page structure, CSS controls presentation, and JavaScript provides behavior.

**How It Works**

A useful order is to plan content, mark it up semantically, add responsive CSS, then implement one interaction.

**Example**

For a navigation menu, test ordinary links first; JavaScript can add a small-screen toggle without making links depend on it.

**Common Errors and Limitations**

Broken relative paths, invalid nesting, selector mistakes, and scripts that run before elements exist are common causes. Use the console, Network panel, and validator.

**Takeaway**

Understanding Building a Website From Scratch: What I Learned starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**Planning and Building From the Browser Outward**

Begin with a content outline instead of a layout grid. For a portfolio, write the intended headline and paragraph, place a project link, and identify the main navigation. Convert that structure into semantic HTML: header, main, section, article, nav, and footer. Use heading levels to describe the document; CSS should not be used to fake the meaning of a heading.

Create the smallest local project: one HTML file, one stylesheet, and one script if needed. Open the page in the browser and inspect how its natural layout behaves before adding decorations. Add CSS only for the visual rules that solve a real problem, such as text contrast or a readable grid. Keep asset paths relative and document the folder structure.

**A Browser-Tested Workflow**

1. Use the HTML validator or browser parser to catch mismatched tags.
2. Test the page at 320 pixels, a laptop width, and with 200% zoom.
3. Navigate every control with the keyboard and confirm that focus remains visible.
4. Disable JavaScript temporarily; important links and content should still work.
5. Use the Network panel to find missing files, slow assets, or unintended requests.

The limitation is that a visual result can look complete while accessibility or source structure is poor. Favor semantic elements and simple CSS over a complicated component for a static page.

**Takeaway**

Building from scratch is successful when content, structure, presentation, and behavior are independently understandable. Each extra tool should earn its place by solving a demonstrated problem.
