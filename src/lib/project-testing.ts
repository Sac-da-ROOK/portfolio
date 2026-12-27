type TestCase = {
    feature: string;
    steps: string;
    expected: string;
    actual: string;
    status: "Pass" | "Fail" | "Not tested";
    next: string;
};

export type ProjectTestReport = {
    summary: string;
    environment: string;
    method: string;
    limitations: string[];
    cases: TestCase[];
    correction?: {
        description: string;
        patch: string;
    };
};

const environment = "2026-12-27; Windows; Chromium 150 (Electron 43.8.13), automated browser";

export const projectTestReports: Record<string, ProjectTestReport> = {
    ultimatetype: {
        summary: "The live app failed to initialize in this browser. Restarting the test made the typing view usable; controlled metric checks then exposed overcounting.",
        environment,
        method: "Live demo and its recorded source snapshot. Restart was used after the startup error. Metric fixtures call computeMetrics from browser developer tools with a 10-second elapsed time; WPM uses correct characters / 5 / minutes, without counting an untyped trailing space. The backspace check used synthetic keyboard/input events and controlled in-memory state; the timer was accelerated. Storage writes were disabled for testing.",
        limitations: [
            "The live startup error remains unresolved: Lucide replaces the theme icon with SVG, but applyTheme looks for an i element.",
            "Metric fixtures are controlled function checks, not timed human typing trials. Browser timing, long passages, assistive technology, other devices and browsers were not tested.",
            "Accuracy below uses correct typed characters divided by typed characters. The app also counts untyped target characters; its intended accuracy definition should be clarified before changing it."
        ],
        cases: [
            { feature: "Startup", steps: "Open the live demo in a fresh page and inspect the word area and browser console.", expected: "Typing words and controls initialize without an exception.", actual: "Word area was empty; applyTheme threw while accessing the missing icon. Restart rendered words.", status: "Fail", next: "Fix the theme icon lookup in UltimateType, then retest initial load." },
            { feature: "Exact word WPM", steps: "Call computeMetrics([], 'hello', ['hello'], 30, 20).", expected: "5 correct characters over 10 seconds = 6 WPM; accuracy 100%.", actual: "7 WPM, 100%; the function counted 6 correct characters although no space was typed.", status: "Fail", next: "Count a separating space only when actually entered and retest." },
            { feature: "Partial and blank", steps: "Call computeMetrics with target 'hello' and current input 'hel', then ''. Use 30 seconds total and 20 remaining.", expected: "'hel': 4 WPM and 100% of typed characters correct; blank: 0 WPM and no typed errors.", actual: "'hel': 4 WPM and 60% accuracy, with 2 untyped characters counted as errors; blank: 0 WPM and 5 errors.", status: "Fail", next: "Decide and document whether untyped characters count as errors." },
            { feature: "Punctuation", steps: "Call computeMetrics([], 'hi!', ['hi!'], 30, 20).", expected: "3 correct characters over 10 seconds = 4 WPM and 100% accuracy.", actual: "5 WPM and 100% accuracy; the function counted 4 correct characters.", status: "Fail", next: "Retest punctuation and actual word separators after correcting character counting." },
            { feature: "Backspace", steps: "Restart; set the first target to 'hello'; enter 'helx', backspace to 'hel', then enter 'hello'. Set 20 seconds remaining.", expected: "Corrected input 'hello', one backspace, 100% accuracy and 6 WPM at 10 seconds.", actual: "Input was 'hello' with one backspace and 100% accuracy; reported 7 WPM.", status: "Fail", next: "Fix WPM counting and repeat with real keyboard input and longer passages." },
            { feature: "Timer expiry", steps: "Start a test, set timeLeft to 1 in memory, and wait for the next timer tick.", expected: "At 0, the test finishes and shows results.", actual: "timeLeft became 0 and status became finished; result view appeared.", status: "Pass", next: "Repeat a full unmodified 30-second test and verify post-expiry input." },
            { feature: "Full-length timer", steps: "Type through a normal 30-second run and try entering more text after expiry.", expected: "Timer finishes near 30 seconds; subsequent input is ignored.", actual: "Not tested.", status: "Not tested", next: "Run without changing the clock or input events." }
        ]
    },
    omnimath: {
        summary: "One independently calculated question per operation and difficulty was accepted: 25 of 25 samples. A decimal answer was incorrectly accepted after integer truncation.",
        environment,
        method: "Live demo, standalone local-memory mode. For each of five difficulty settings, generate one question for each of addition, subtraction, multiplication, division and PEMDAS, calculate its answer independently and submit it. Random questions differ on each run; local storage writes were disabled during the test.",
        limitations: [
            "One sample per combination does not cover every randomized template or prove all generated answers are correct.",
            "The input is numeric and the generators target integer results; fraction strings, equivalent expressions and fractional rounding are not supported or tested as valid answers.",
            "Negative operands were sampled, but a generated negative correct answer was not observed. Firebase sync and browsers or devices beyond this environment were not tested."
        ],
        cases: [
            { feature: "Preschool: 5 operations", steps: "Choose Preschool; solve one generated question per operation.", expected: "1+3=4; 7-3=4; 4×2=8; 4÷2=2; 5+2=7.", actual: "All 5 independently calculated answers were accepted.", status: "Pass", next: "Repeat with additional random values and incorrect answers." },
            { feature: "Elementary: 5 operations", steps: "Choose Elementary; solve one generated question per operation.", expected: "50+40=90; 23-16=7; 9×7=63; 15÷3=5; 4×3+8=20.", actual: "All 5 independently calculated answers were accepted.", status: "Pass", next: "Exercise alternate inputs and boundary values." },
            { feature: "Middle School: 5 operations", steps: "Choose Middle School; solve one generated question per operation.", expected: "548+483=1031; 884-576=308; 26×4=104; 20÷2=10; 18÷3+20=26.", actual: "All 5 independently calculated answers were accepted.", status: "Pass", next: "Sample every alternative template, including powers." },
            { feature: "High School: 5 operations", steps: "Choose High School; solve one generated question per operation.", expected: "|-10|+168=178; 401-(-37)=438; √144×10=120; √8100÷10=9; 25+8×7=81.", actual: "All 5 independently calculated answers were accepted.", status: "Pass", next: "Sample power/subtraction templates and negative outcomes where generated." },
            { feature: "College: 5 operations", steps: "Choose College; solve one generated question per operation.", expected: "Σ(i=1..3)(2i+10)=42; 5!-2!=118; det([[8,2],[2,4]])=28; log₅(125)×5=15; 5!÷2!+log₃(9)=62.", actual: "All 5 independently calculated answers were accepted.", status: "Pass", next: "Sample more matrices, factorials and logarithms." },
            { feature: "Blank and negative answer", steps: "At Preschool addition, submit blank; separately submit -1 for 4+3.", expected: "Blank is not submitted; -1 is rejected with the correct answer 7.", actual: "Blank left the input enabled; -1 was marked incorrect and 7 shown.", status: "Pass", next: "Test negative correct answers if a supported template can generate them." },
            { feature: "Decimal truncation", steps: "At Preschool addition, submit 6.9 for 5+1.", expected: "Reject 6.9 because the answer is 6.", actual: "Marked correct and recorded as 6: validation uses parseInt.", status: "Fail", next: "Validate the entire numeric value instead of truncating; retest in OmniMath." },
            { feature: "Fraction or expression input", steps: "Try to enter 1/2 or an equivalent expression into the numeric answer field.", expected: "If expression answers become supported, parse them without accepting invalid values.", actual: "Not tested as a supported input; the current answer field is numeric.", status: "Not tested", next: "Define supported answer formats before adding expression or fraction tests." }
        ]
    },
    mathsprint: {
        summary: "On the live demo, one correct middle-difficulty addition earned 14 points; reset left the score and question count visible. A locally patched snapshot cleared both.",
        environment,
        method: "Live demo for scoring, pause, input and expiry; storage writes disabled. The reset comparison used the recorded source snapshot and the same snapshot with the linked patch, served locally. Both runs used middle difficulty, addition, one correct answer and reset. Fraction, negative and expiry tests set in-memory answer or time fixtures.",
        limitations: [
            "The reset patch was tested locally only; it is not applied to the MathSprint repository or deployed demo.",
            "The 1/2, -2 and 1/0 checks used controlled correctAnswer values, not randomly generated questions; expiry was accelerated by setting time to 1 second.",
            "Only the listed browser and samples were checked. Full-duration timing, all modes, high-streak bonuses, other devices and performance under load remain untested."
        ],
        correction: {
            description: "Reset fix: clear score, streak, total questions and correct count before refreshing the UI. The patch targets the recorded MathSprint source snapshot; review and apply it in that separate repository, then deploy and retest.",
            patch: "/patches/math-sprint-reset.patch"
        },
        cases: [
            { feature: "Scoring and rapid blank", steps: "Start middle-difficulty addition, answer 1+31 with 32, then immediately submit the now-empty input.", expected: "One correct answer earns 14 points; blank repeat adds nothing.", actual: "14 points and 1 question after both submissions.", status: "Pass", next: "Test rapid nonblank double submissions and streak thresholds." },
            { feature: "Pause", steps: "Pause an active 30-second run and wait approximately 2.2 seconds.", expected: "Question says Paused and countdown stays fixed.", actual: "Question said Paused; timer remained at 30.", status: "Pass", next: "Check pause/resume preserves or replaces the question as intended." },
            { feature: "Reset: before / after", steps: "On both recorded snapshot and patched copy: middle difficulty, answer one addition correctly, then press Reset.", expected: "Score, streak and question count all return to 0; input disabled.", actual: "Before: 14 points, 1 streak, 1 question remained. Patched copy: 0 points, 0 streak, 0 questions; input disabled.", status: "Fail", next: "Apply the locally verified patch to MathSprint and rerun against the deployed demo." },
            { feature: "Fraction and negative", steps: "With an active run, set correctAnswer to 0.5 and submit 1/2; then set it to -2 and submit -2.", expected: "Both equivalent values are accepted.", actual: "Both accepted; score advanced from 0 to 14 to 28.", status: "Pass", next: "Repeat using naturally generated fraction and rate questions." },
            { feature: "Zero denominator", steps: "With an active run, set correctAnswer to 1 and submit 1/0.", expected: "Reject an undefined fraction; award no points.", actual: "Accepted as 1 and awarded 14 points because parsing falls back to parseFloat.", status: "Fail", next: "Reject invalid fractions before numeric fallback; add regression tests." },
            { feature: "Timer expiry", steps: "Start a run, set time to 1 second and wait for a tick.", expected: "At 0, end the run and disable input.", actual: "Timer reached 0, input was disabled and the page showed Time's up!", status: "Pass", next: "Repeat with the full 15-second mode and near-zero skips." },
            { feature: "Adaptive difficulty", steps: "With middle difficulty and level 1, inspect adaptiveRange at scores 0, 49, 50, 149, 150, 299 and 300.", expected: "Base range 50; thresholds at 50, 150 and 300 scale it to 75, 100 and 150.", actual: "Ranges were 50, 50, 75, 75, 100, 100 and 150 respectively.", status: "Pass", next: "Verify naturally generated questions across thresholds during real play." },
            { feature: "Rapid nonblank submissions", steps: "Submit two nonblank answers in quick succession during one question transition.", expected: "Each answer is evaluated at most once against its intended question.", actual: "Not tested; the blank repeat above is not a double nonblank submission.", status: "Not tested", next: "Add a deterministic event-order regression test." }
        ]
    }
};
