export type JournalConcept = {
    id: string;
    title: string;
    subject: string;
    definition: string;
    articles: string[];
    related: string[];
};

export const journalConcepts: JournalConcept[] = [
    { id: "iteration", title: "Iteration", subject: "Computing", definition: "One pass through a loop's body.", articles: ["what-actually-happens-inside-a-loop", "why-range-is-so-useful"], related: ["range", "feedback"] },
    { id: "range", title: "Python range", subject: "Computing", definition: "A compact sequence of integers specified by start, excluded stop, and step.", articles: ["why-range-is-so-useful", "what-actually-happens-inside-a-loop"], related: ["iteration"] },
    { id: "control", title: "Control group", subject: "Research", definition: "A comparison group used to help assess the effect of a treatment.", articles: ["why-scientists-need-control-groups", "what-makes-a-good-science-experiment"], related: ["variable", "evidence"] },
    { id: "variable", title: "Variable", subject: "Research", definition: "A characteristic that can change or be measured in an investigation.", articles: ["how-to-turn-a-question-into-an-experiment", "what-makes-a-good-science-experiment"], related: ["control", "evidence"] },
    { id: "evidence", title: "Evidence", subject: "Research", definition: "Observations or measurements used to assess a claim, interpreted with their limitations.", articles: ["how-scientists-use-data-to-make-conclusions", "why-scientists-need-control-groups"], related: ["control", "variable"] },
    { id: "feedback", title: "Feedback", subject: "Robotics", definition: "Information about a system's behavior used to adjust what it does next.", articles: ["how-robots-use-feedback", "what-is-a-pid-controller"], related: ["sensor", "iteration"] },
    { id: "sensor", title: "Sensor", subject: "Robotics", definition: "A device that measures a physical condition and produces a signal.", articles: ["how-robot-sensors-work", "how-robots-use-feedback"], related: ["feedback"] },
];

export type PracticeQuestion = {
    prompt: string;
    options: string[];
    answer: number;
    explanation: string;
};

export const journalQuizzes: Record<string, PracticeQuestion[]> = {
    "what-actually-happens-inside-a-loop": [
        { prompt: "What is an iteration?", options: ["One pass through a loop's body", "The end of the program", "A type of list"], answer: 0, explanation: "Each pass through the loop body is an iteration." },
        { prompt: "If the list is empty, how many times does a for-loop body run?", options: ["Once", "Zero times", "Forever"], answer: 1, explanation: "There are no items to process, so the body does not run." },
    ],
    "why-range-is-so-useful": [
        { prompt: "Which values does range(2, 6) produce?", options: ["2, 3, 4, 5, 6", "2, 3, 4, 5", "1, 2, 3, 4, 5"], answer: 1, explanation: "The stop value, 6, is excluded." },
        { prompt: "What happens with a step of zero?", options: ["The sequence repeats zero", "The range is empty", "The step is invalid"], answer: 2, explanation: "Python does not allow zero as a range step." },
    ],
    "how-robots-use-feedback": [
        { prompt: "What does a closed-loop controller compare?", options: ["The target and the measurement", "Two unrelated targets", "Only the motor voltage"], answer: 0, explanation: "The controller compares the measured behavior with its target." },
        { prompt: "Does feedback guarantee accuracy?", options: ["Yes, in all conditions", "No, sensors, delays and actuator limits still matter"], answer: 1, explanation: "Feedback can help correct behavior, but the article explains several important limitations." },
    ],
};
