---
title: "♟️ What Chess and Robotics Have in Common"
description: "A reflection and explanation of what chess and robotics have in common based on the way I think about science, engineering, and learning in practice."

category: "Chess + STEM"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-12-09"
time: "20:00"
---

**♟️ What Chess and Robotics Have in Common**

Chess and robotics both involve choosing actions in a system whose state changes over time. In chess, the state is visible on the board and a move follows exact rules. A robot’s state may include its position, sensor readings, motor speed, battery level, and the location of obstacles. Its sensors do not provide a perfect view, so the robot must estimate what is happening before acting.

This difference makes the comparison useful. A chess player can calculate that a square is attacked; a mobile robot may only infer that an obstacle is nearby from a noisy distance sensor. Both must consider consequences, but robotics also has physical uncertainty, delays, and safety limits.

**A shared planning sequence**

1. Observe the current situation: inspect the board or collect sensor data.
2. Estimate the state: determine which pieces are threatened, or where the robot likely is.
3. Define a goal and constraints: protect the king, or reach a waypoint without collision.
4. Choose an action and predict what it will change.
5. Measure the result and update the next decision.

For example, a chess player may plan a route for a rook along an open file, but must check whether the opponent can block or attack it. A robot may plan a path around an obstacle, then use new sensor data to correct its direction if the obstacle is closer than predicted. In both cases, a plan is provisional and must respond to feedback.

A common misconception is that planning guarantees success. In chess, an opponent can disrupt a plan; in robotics, wheel slip or sensor error can make a predicted path inaccurate. Another is that robots act like chess engines with complete information. Real robots operate in noisy environments and need robust control, not just a sequence of ideal moves.

The STEM connection is the loop of sensing, modeling, planning, acting, and correcting. Chess offers a clean environment for thinking about choices and counter-moves; robotics shows why real-world systems need feedback. The takeaway is to plan ahead while continuously checking whether the actual state still matches the plan.
