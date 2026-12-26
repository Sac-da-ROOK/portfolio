---

title: "✨ Why range() Is So Useful"
description: "How Python's range() function makes loops easier to control and why it has become one of the most useful tools I've learned."

category: "Projects"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

 - Research

 - Learning

date: "2026-11-21"
time: "16:53"
---

# Why range() Is So Useful

`range()` describes a sequence of integers and is useful when a loop needs a count or a particular progression. Its arguments specify a start, a stop, and optionally a step. The stop is excluded, which is the detail I check first.

## Read the three forms

- `range(5)` produces `0, 1, 2, 3, 4`.
- `range(2, 6)` produces `2, 3, 4, 5`.
- `range(2, 9, 3)` produces `2, 5, 8`.

The default start is zero and the default step is one. A negative step counts backward: `range(5, 0, -1)` produces `5, 4, 3, 2, 1`. A step of zero is invalid.

## Build a multiplication table

```python
number = 4
for multiplier in range(1, 6):
    print(number, "×", multiplier, "=", number * multiplier)
```

Choose `1` as the start because the table begins with one, and choose `6` as the excluded stop so that five is included. Predict the first line as `4 × 1 = 4` and the last as `4 × 5 = 20` before running it.

## Test boundaries and decide when to use it

Temporarily use `list(range(1, 6))` to inspect a small range. Test equal start and stop values, a negative step, and a step that skips over the stop. `range(5, 0)` is empty because the default positive step cannot reach a smaller stop.

Use `range()` for a count or integer positions. When processing every item in a list, `for item in items` is often clearer than indexing through `range(len(items))`; use `enumerate()` when both index and item are needed.

Common pitfalls are assuming the stop is included, choosing the wrong step direction, and passing floats instead of integers. A range object represents its sequence compactly without creating a list of all values; converting it to a list for a huge range can consume substantial memory.

Review start, stop, and step together. Clear boundaries prevent off-by-one errors and make loop behavior predictable.
