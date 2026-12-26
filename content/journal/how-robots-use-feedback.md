---
title: "🤖 How Robots Use Feedback"
description: "A reflection and explanation of how robots use feedback based on the way I think about science, engineering, and learning in practice."

category: "Robotics & Engineering"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-05-04"
time: "13:49"
---
**🤖 How Robots Use Feedback**

Feedback is information about a system's actual behavior that is used to adjust what it does next. In an open-loop system, a command is issued without checking the result; a motor may be told to run for a fixed time. In a closed-loop system, a sensor measures the outcome and the controller compares it with a target. The difference is called error, and the controller uses it to reduce that error.

A robot trying to reach a motor position illustrates the idea. It receives a target, reads an encoder, subtracts measured position from the target, and changes motor output based on the remaining error. As the motor approaches the target, the controller can reduce power to avoid overshooting. Feedback helps compensate for changes in load or battery level, but only if measurements are timely and meaningful.

### Build a useful feedback loop

Specify target and measurement in compatible units. Check sensor direction and calibration: if a positive command produces a negative reading, correction will make the error worse. Test slowly with a modest target, log target, measurement, error, and output, then increase demands gradually. If response is slow, oscillatory, or biased, investigate the sensor, mechanical friction, timing, and controller settings separately.

Feedback cannot fix a disconnected sensor, stuck mechanism, or actuator with insufficient power. A delayed sensor may make the controller react to old information; noisy readings can produce jitter; saturated actuators cannot deliver the requested correction. Filtering can reduce noise but add delay. A dependable loop needs sound sensor placement, known actuator limits, tested controller parameters, and a safe response when readings are invalid. Feedback corrects behavior; it does not guarantee accuracy.
