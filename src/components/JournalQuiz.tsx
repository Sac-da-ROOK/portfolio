"use client";

import { useState } from "react";
import type { PracticeQuestion } from "@/lib/journal-learning";

export default function JournalQuiz({ questions }: { questions: PracticeQuestion[] }) {
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [checked, setChecked] = useState(false);
    const complete = questions.every((_, index) => answers[index] !== undefined);
    const score = questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0);

    return <section className="mt-8 rounded-[1.75rem] border border-amber-300/50 bg-amber-50/80 p-5 sm:p-6" aria-labelledby="practice-title">
        <h2 id="practice-title" className="text-xl font-semibold">Practice what you learned</h2>
        <p className="mt-2 text-sm text-slate-700">Optional practice; answers stay on this page.</p>
        <div className="mt-4 space-y-5">
            {questions.map((question, index) => <fieldset key={question.prompt}>
                <legend className="font-semibold">{index + 1}. {question.prompt}</legend>
                <div className="mt-2 space-y-2">{question.options.map((option, optionIndex) => <label key={option} className="flex items-start gap-2 text-sm">
                    <input type="radio" name={`practice-${index}`} checked={answers[index] === optionIndex} onChange={() => { setAnswers((current) => ({ ...current, [index]: optionIndex })); setChecked(false); }} className="mt-1 accent-amber-600" />
                    {option}
                </label>)}</div>
                {checked ? <p className="mt-2 text-sm font-semibold text-slate-800">{answers[index] === question.answer ? "Correct." : "Not quite."} {question.explanation}</p> : null}
            </fieldset>)}
        </div>
        <button type="button" disabled={!complete} onClick={() => setChecked(true)} className="mt-5 rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">Check answers</button>
        {!complete ? <p className="mt-2 text-sm text-slate-700">Choose an answer for each question first.</p> : null}
        {checked ? <p role="status" className="mt-3 font-semibold">{score} of {questions.length} correct</p> : null}
    </section>;
}
