---

title: "✨ For Loops vs. While Loops"
description: "Understanding the difference between for loops and while loops and when each type of loop can be useful."

category: "Projects"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

 - Research

 - Learning

date: "2026-12-01"
time: "19:51"
---

# for Loops vs. while Loops

Both `for` and `while` repeat code, but they describe repetition differently. I think of `for` as working through items and `while` as continuing while a condition remains true. Choosing the form that matches the task makes a program easier to read and test.

## Process a known collection

Use `for` when the work is naturally “for each item,” even if the collection's length is not known in advance:

```python
scores = [82, 91, 76]
for score in scores:
    print(score)
```

Python takes each score in turn and stops when the list is exhausted. For a fixed number of repetitions, `for number in range(1, 6)` visits 1 through 5. The stop value is excluded.

## Wait for a changing condition

Use `while` when the stopping point depends on what happens during execution:

```python
choice = ""
while choice not in ("start", "quit"):
    choice = input("Choose start or quit: ").strip().lower()
print("Selected:", choice)
```

The loop checks the condition before each iteration. An invalid choice repeats the prompt; a valid one makes the condition false. A real program should also consider input ending unexpectedly, such as when a user sends EOF.

## Test and review

For the `for` example, try an empty list, one score, and several scores. Check that the first and last items appear exactly once. For the `while` example, try a valid choice immediately, an invalid choice followed by a valid one, and extra spaces or capital letters.

A common mistake is writing a `while` condition without changing the state it checks, creating an unintended infinite loop. Another is changing a list while iterating and accidentally skipping elements. `break` exits the nearest loop; `continue` skips the remainder of the current iteration, so check that it does not skip a necessary update.

The takeaway: choose `for` for an iterable or known count and `while` for a condition-driven process. Neither is automatically better; the clearest stopping rule is usually the better guide.
