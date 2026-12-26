---
title: "🤖 How Robot Drivetrains Work"
description: "A reflection and explanation of how robot drivetrains work based on the way I think about science, engineering, and learning in practice."

category: "Robotics & Engineering"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-05-09"
time: "11:50"
---
**🤖 How Robot Drivetrains Work**

A drivetrain transfers power from a robot's motors to its wheels or other moving elements. Its geometry determines how the robot starts, turns, handles uneven surfaces, and responds to commands. Common mobile designs include differential drive, where left and right wheels can turn at different speeds, and mecanum or omni-wheel arrangements that add sideways motion at the cost of different traction and complexity.

For differential drive, equal wheel speeds move the robot approximately straight. Different speeds create a turn; opposite directions can rotate it in place. Real motion also depends on wheel diameter, spacing, traction, weight distribution, and floor conditions. Encoders measure wheel rotation, but do not directly reveal whether a wheel slipped. Drivetrain behavior is a combination of mechanical design and control.

### Select and verify a drivetrain

Begin with required motions and environment. Ask whether the robot needs narrow turning, sideways movement, high traction, or stable travel over bumps. Estimate space, load, and speed requirements, then choose a layout. Check that wheels are aligned, securely mounted, and free from binding. Test at low speed on the intended surface: compare commanded and observed straight travel, turns, and stopping. If it drifts, inspect alignment and wheel contact before changing software gains.

More motors do not automatically mean more useful motion. Added weight increases load; poor alignment wastes power; high speed can make control less precise. Omni-directional wheels can move in more directions but may lose traction on rough surfaces. Wheel slip, backlash, and changing battery voltage limit accuracy. A good drivetrain is the simplest arrangement that meets the task reliably, verified by repeatable tests. Keep track of wheel dimensions and placement because small differences can produce persistent turning errors.
