---
title: "💻 The Difference Between a Bug and a Mistake"
description: "A reflection and explanation of the difference between a bug and a mistake based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-04"
time: "10:59"
---
**💻 The Difference Between a Bug and a Mistake**

A bug is implementation behavior that differs from an agreed requirement or intent. A mistake is a broader human error or poor decision.

**How It Works**

A typo can create a bug; an incomplete requirement can make an implementation correct for the text but wrong for the user's need.

**Example**

A function returns 9 for [5,9,9,2]. It is correct for 'largest value' and incomplete if the specification requires every maximum.

**Common Errors and Limitations**

Report reproduction steps, actual result, expected result, and the likely layer: requirement, design, implementation, environment, or test.

**Takeaway**

Understanding The Difference Between a Bug and a Mistake starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**Classifying the Source of a Failure**

A bug is the implementation or configuration behaving differently from an agreed requirement or intended behavior. A human mistake can cause that bug, but the terms are not identical. An unclear prompt can make a code change correct for the literal text and wrong for the user's need.

Suppose a contract says "largest value." Code returning 9 for [5,9,9,2] is consistent with that contract. Code returning 5 is a defect. If the intended result was every index containing the largest value, the contract itself was incomplete.

**Writing a Useful Report**

1. State the reproduction steps and exact input.
2. Separate expected output from actual output.
3. Name the requirement or decision that defines the expected result.
4. Identify whether the defect is in requirement, design, implementation, environment, or test.
5. Suggest a change only after the evidence is clear.

Do not use "bug" to label every problem, or "mistake" to assign personal blame. The category influences which fix belongs next, and it avoids changing a working implementation when the real problem is a missing requirement.

**Takeaway**

Precise classification points to the right layer. It makes review more useful and keeps the focus on observable behavior rather than intent or personality.
