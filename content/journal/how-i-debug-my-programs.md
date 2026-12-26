---
title: "💻 How I Debug My Programs"
description: "A reflection and explanation of how i debug my programs based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-20"
time: "21:03"
---
**💻 How I Debug My Programs**

Debugging is the process of finding why observed behavior differs from an intended result.

**How It Works**

Reproduce the failure, define expected and actual output, inspect a boundary, form one hypothesis, change one thing, and rerun.

**Example**

If a total should be 30 but is 40, inspect the list, initial value, and loop operation before editing the formula.

**Common Errors and Limitations**

Avoid random fixes, ignored warnings, and tests that change to match broken code. Print or debugger evidence should stay close to the state being examined.

**Takeaway**

Understanding How I Debug My Programs starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**Reducing a Failure to Evidence**

My debugging process begins with a reproducible input and a written expected value. If a function produces 40 when it should produce 30, I inspect the first data value, each transformation, and the first wrong result. Printing every variable would create noise; a small checkpoint at a boundary creates evidence.

I then make a hypothesis that can be disproved. For example, "the loop counts the bonus twice" predicts that removing one addition changes the total. I change only that line and rerun the same test. This is more reliable than editing formatting, names, and logic together.

**A Debugging Session**

1. Record the exact command, input, environment, and observed output.
2. Separate syntax, type, logic, state, and external-service failures.
3. Add an assertion or debugger breakpoint near the first wrong state.
4. Change one hypothesis and rerun a controlled test.
5. Add a regression test and test nearby boundaries.

A debugger cannot reveal an incorrect requirement, and a passing test can cover only the examples it knows. Hidden shared state, stale caches, and time-dependent operations remain difficult until the test controls them.

**Takeaway**

Good debugging narrows uncertainty. The goal is not to find a random line that makes the output pass, but to identify why the first wrong state occurred.
