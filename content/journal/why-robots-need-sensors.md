---
title: "🤖 Why Robots Need Sensors"
description: "A reflection and explanation of why robots need sensors based on the way I think about science, engineering, and learning in practice."

category: "Robotics & Engineering"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-04-18"
time: "16:09"
---
**🤖 Why Robots Need Sensors**

Robots need sensors because motors and programs alone do not reveal what is happening in the environment. A command can tell a wheel to turn, but without measurement the robot may not know whether it moved, hit an obstacle, or slipped. Sensors provide observations that help a robot estimate conditions and adjust its actions. They are the bridge between a programmed plan and a changing physical world.

Different tasks need different measurements. Encoders measure shaft rotation; distance sensors estimate proximity; cameras capture image patterns; inertial sensors measure acceleration and rotation. These readings are not perfect descriptions of reality. An encoder can track a slipping wheel, a distance sensor can miss an angled surface, and a camera can be confused by lighting. A robot's decisions are only as reliable as measurements and assumptions behind them.

### Choose and validate a sensor

Start with the question the robot must answer. Determine required range, precision, update speed, mounting location, environment, and power limits. Select a sensor whose capabilities match that question. Calibrate it using known references across the expected operating range. Repeat measurements and test under likely conditions such as different lighting, angles, motion, or surfaces. Log raw values and verify that the program handles missing or out-of-range readings sensibly.

More sensors are not automatically better. They can provide complementary evidence, but they also require calibration, alignment, and rules for resolving disagreement. A sensor should not be treated as an unquestionable truth source. If a reading is uncertain, the robot may need to slow, pause, or seek a new observation. Thoughtful sensor selection and error handling make autonomy possible, while awareness of sensor limits prevents false confidence.
