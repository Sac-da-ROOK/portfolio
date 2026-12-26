---
title: "💻 Frontend vs. Backend"
description: "A reflection and explanation of frontend vs. backend based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-27"
time: "12:57"
---
**💻 Frontend vs. Backend**

The frontend presents the interface and runs in or near the browser; the backend manages data, permissions, and protected operations on a server.

**How It Works**

The frontend sends an HTTP request, the backend validates and processes it, and both sides receive a contract describing status and data.

**Example**

A profile editor sends new values to a server route, which checks the session and fields before updating a database.

**Common Errors and Limitations**

Do not rely on browser validation or expose secrets. Test the HTTP boundary, permission checks, error responses, and stale frontend state.

**Takeaway**

Understanding Frontend vs. Backend starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**Following a Single Request**

Imagine an account form. The frontend owns the visible fields, loading state, validation hints, and the HTTP call. The backend owns authentication, authorization, database writes, and data that must survive a page refresh. Neither side should treat the other as the only trust boundary.

The browser might send POST /profile with JSON containing displayName and timezone. The backend first checks that the request belongs to an authenticated user, then validates the types and allowed timezone names. It updates only that user's profile and returns a narrow success object or a categorized error. The frontend checks the status and updates the interface; it does not infer success merely because JavaScript reached the end of a function.

**Boundary Tests**

- Test a valid value, a missing field, and an oversized field.
- Attempt access as a logged-out user and as a different user.
- Disconnect the network and inspect whether the form offers a recoverable state.
- Return an error that uses a public code but no private server details.

A 200 status means the HTTP exchange succeeded, not necessarily that a business rule succeeded. Conversely, a 500 status can occur while the browser's first request is later completed; prevent duplicate writes with an idempotency rule or a stable operation identifier where appropriate.

**Takeaway**

Draw the responsibility boundary before coding. The frontend makes work clear to people; the backend preserves the rules and data that the public interface cannot enforce itself.
