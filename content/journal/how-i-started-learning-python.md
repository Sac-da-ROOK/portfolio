---
title: "✨ How I Started Learning Python"
description: "How I got started with Python, what I struggled with at first, and what learning programming has taught me so far."

category: "Projects"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-11-30"
time: "19:22"
---

# How I Started Learning Python

When I started learning Python, I thought programming was mostly memorizing commands. Combining small ideas into a working program showed me that the harder—and more interesting—part is thinking through a problem. Variables, input, conditions, loops, and functions became useful when they had a purpose.

## Start with one question

Instead of studying every feature at once, pick a small result: “Can I print a multiplication table?” First display one calculation. Then use a loop to repeat it for several numbers:

```python
number = 4
for multiplier in range(1, 6):
    print(number, "×", multiplier, "=", number * multiplier)
```

Predict the first and last lines before running it: `4 × 1 = 4` and `4 × 5 = 20`. Once those work, change `number` and repeat the check. This exercise combines a variable, a loop, and arithmetic without requiring a large project.

## Add concepts deliberately

Next, replace the fixed number with `int(input("Number: "))`. Decide whether the program accepts whole numbers only or also needs decimals; use `float()` if decimals are part of the requirement. Later, put the table logic in a function so it can be called for several numbers.

After each change, trace the data: input arrives as text, conversion creates a number, and multiplication produces the displayed result. If the program runs but the answer is wrong, inspect the values rather than assuming the absence of an error means success.

## Review with examples

Try zero, a negative number, and a normal positive number. Try nonnumeric input too: the simple conversion raises `ValueError`, so a user-facing version needs a clear error or retry. Check that `range(1, 6)` includes 1 but excludes 6; off-by-one errors are easy to miss when only a middle line is checked.

My main lesson was to break a problem into small steps and use mistakes as evidence. Build one behavior, predict and test it, then add the next. That process is more useful than memorizing syntax without knowing when to apply it.
