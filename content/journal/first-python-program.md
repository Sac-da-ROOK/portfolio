---
title: "✨ The First Python Program I Ever Made"
description: "Looking back at my first Python program and how a simple program became the beginning of my programming journey."

category: "Projects"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-11-29"
time: "11:26"
---

# The First Python Program I Ever Made

My first Python programs used small pieces: displaying text, accepting input, performing calculations, and making decisions. Writing and running instructions made programming feel like something I could create rather than just read about. A small exercise like the one below provides a way to practice those same building blocks; it is an example, not a reconstruction of my first program.

## Build a simple number adder

Start by describing the behavior: ask for two whole numbers, add them, and display the result. Save these instructions in a file named `number_adder.py`:

```python
first = int(input("First number: "))
second = int(input("Second number: "))
total = first + second
print("Sum:", total)
```

Run the file with `python number_adder.py`. The `input()` calls return text, so `int()` converts it before addition. Without conversion, `"2" + "3"` would produce `"23"`, not `5`.

## Test and review

Before running, predict the output for `2` and `3`. Then try `0` and `7`, and `-4` and `2`. Compare each result with a calculation on paper. Entering `hello` produces a `ValueError`: the program currently expects integers. That is a useful limitation to record, not proof that the arithmetic is wrong.

Decide what to do next. For a first exercise, an error may be acceptable if the prompts clearly request whole numbers. For a program intended for other people, add error handling and a helpful retry message, then test invalid input again.

## Takeaway

Computers follow instructions literally: a syntax error can stop execution, while a logic error can produce a plausible but incorrect answer. Keep the first version small, use clear names, test normal and boundary cases, and change one thing at a time. A first program does not need to be impressive; it is a starting point for the cycle of writing, running, reviewing, and improving.
