import Section from "@/components/Section";
import BookCarousel from "@/components/BookCarousel";

const library = [
    {
        title: "The Number Devil",
        author: "Hans Magnus Enzensberger",
        completed: "May 2025",
        rating: 9,
        ideas: [
            "Patterns often hide inside simple arithmetic.",
            "Mathematics is more creative than it first appears.",
            "A good puzzle can reveal a deeper idea faster than a formula."
        ],
        favoriteConcept: "Pattern recognition and mathematical intuition",
        reflection: "This book changed the way I think about math by showing that curiosity and play are often the beginning of real understanding.",
        cover: "from-amber-200 via-yellow-100 to-orange-200",
        short: "ND"
    },
    {
        title: "The Joy of x",
        author: "Steven Strogatz",
        completed: "June 2025",
        rating: 9,
        ideas: [
            "Mathematics explains structure in the world around us.",
            "Simple equations can describe surprisingly complex systems.",
            "A good idea in math often connects many fields at once."
        ],
        favoriteConcept: "How mathematical ideas show up in everyday life",
        reflection: "It made me see math as a way of thinking, not just a subject in school. That shift matters because I now look for patterns and explanations more often.",
        cover: "from-cyan-200 via-sky-100 to-indigo-200",
        short: "Jx"
    },
    {
        title: "How Not to Be Wrong",
        author: "Jordan Ellenberg",
        completed: "July 2025",
        rating: 8,
        ideas: [
            "Logic and probability help test ideas more carefully.",
            "Mistakes often come from bad assumptions, not bad effort.",
            "Reasoning is useful outside the classroom as well as inside it."
        ],
        favoriteConcept: "Probability and avoiding false certainty",
        reflection: "This book made me more careful with claims and more aware of how easy it is to look confident without being correct. It changed my thinking in a useful way.",
        cover: "from-emerald-200 via-teal-100 to-cyan-200",
        short: "HN"
    },
    {
        title: "What If?",
        author: "Randall Munroe",
        completed: "August 2025",
        rating: 9,
        ideas: [
            "Big questions become clearer when broken into simple assumptions.",
            "Science can be playful while still being serious.",
            "Unusual questions can lead to strong explanations."
        ],
        favoriteConcept: "Using rough calculations to explore the impossible",
        reflection: "It made me more comfortable asking strange questions and testing them with logic. That kind of thinking is excellent for science and curiosity.",
        cover: "from-violet-200 via-fuchsia-100 to-pink-200",
        short: "WI"
    },
    {
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        completed: "September 2025",
        rating: 8,
        ideas: [
            "The universe is deeply connected to physics and mathematics.",
            "Big questions often begin with simple observations.",
            "Even difficult ideas can be explained with careful language."
        ],
        favoriteConcept: "Cosmology and the structure of time and space",
        reflection: "It made me realize that big scientific ideas are not just about formulas—they are about asking better questions about reality itself.",
        cover: "from-slate-200 via-slate-100 to-indigo-200",
        short: "BH"
    },
    {
        title: "The Elegant Universe",
        author: "Brian Greene",
        completed: "October 2025",
        rating: 8,
        ideas: [
            "Theories can be elegant even when they are difficult to understand.",
            "Physics is often about finding deeper patterns beneath appearances.",
            "Big ideas in science can be both conceptual and beautiful."
        ],
        favoriteConcept: "The search for a single underlying explanation in physics",
        reflection: "This book helped me understand that science is not only about proving things—it is also about looking for deeper order in nature.",
        cover: "from-indigo-200 via-blue-100 to-cyan-200",
        short: "EU"
    },
    {
        title: "The Story of Physics",
        author: "J. P. McEvoy and Oscar Zarate",
        completed: "November 2025",
        rating: 8,
        ideas: [
            "Physics grew from experiments and observation, not just theory.",
            "Scientific ideas often change when new evidence appears.",
            "The history of science is full of people who improved the field by testing their assumptions."
        ],
        favoriteConcept: "How scientific ideas evolve over time",
        reflection: "It made me more patient with the process of learning. Progress in science is not always clean, but it is often built through careful revision and persistence.",
        cover: "from-red-200 via-orange-100 to-amber-200",
        short: "SP"
    },
    {
        title: "The Signal and the Noise",
        author: "Nate Silver",
        completed: "December 2025",
        rating: 7,
        ideas: [
            "Not every pattern in data is meaningful.",
            "Good prediction requires filtering signal from noise.",
            "Evidence is stronger when the method is transparent."
        ],
        favoriteConcept: "Separating real patterns from misleading ones",
        reflection: "This book taught me that data can be convincing but still wrong, which made me more careful about how I interpret information.",
        cover: "from-slate-300 via-sky-100 to-blue-200",
        coverImage: {
            src: "https://upload.wikimedia.org/wikipedia/commons/7/76/The_Signal_and_the_Noise.jpg",
            source: "https://commons.wikimedia.org/wiki/File:The_Signal_and_the_Noise.jpg",
        },
        short: "SN"
    },
    {
        title: "The Code Book",
        author: "Simon Singh",
        completed: "January 2026",
        rating: 9,
        ideas: [
            "Cryptography is deeply connected to logic and problem-solving.",
            "Security depends on clever design as much as brute force.",
            "Code can be both mathematical and practical."
        ],
        favoriteConcept: "How encryption turns logic into protection",
        reflection: "It changed how I think about information systems and made me more interested in how computers protect ideas and data.",
        cover: "from-emerald-200 via-lime-100 to-cyan-200",
        short: "CB"
    },
    {
        title: "The Art of Thinking Clearly",
        author: "Rolf Dobelli",
        completed: "February 2026",
        rating: 8,
        ideas: [
            "Bias affects even careful thinking.",
            "Good decisions are improved by slowing down and checking assumptions.",
            "Clear thinking is a skill that can be trained."
        ],
        favoriteConcept: "Cognitive bias and decision quality",
        reflection: "This book changed my thinking by helping me notice how easy it is to be confident without being accurate. It pushed me toward better habits of reflection.",
        cover: "from-rose-200 via-pink-100 to-violet-200",
        short: "AT"
    }
];

const courses = [
    { title: "Algebra: Elementary to Advanced — Johns Hopkins University", href: "https://www.coursera.org/learn/algebra-i" },
    { title: "How to Get Into Robotics — Coursera", href: "https://www.coursera.org/learn/how-to-get-into-robotics" },
    { title: "Google Data Analytics Professional Certificate — Google", href: "https://www.coursera.org/professional-certificates/google-data-analytics" },
    { title: "AI For Everyone — Andrew Ng / DeepLearning.AI", href: "https://www.coursera.org/learn/ai-for-everyone" }
];

const currentExplorations = [
    {
        subject: "Biology",
        items: [
            { topic: "Molecular genetics", detail: "Gene expression, regulation, and cellular signaling" },
            { topic: "Systems physiology", detail: "Homeostasis, feedback, and organ-system interactions" },
            { topic: "Experimental biology", detail: "Study design, statistical evidence, and data interpretation" }
        ]
    },
    {
        subject: "Mathematics",
        items: [
            { topic: "Calculus & differential equations", detail: "Rates of change, accumulation, and dynamic systems" },
            { topic: "Linear algebra", detail: "Vectors, matrices, transformations, and modeling" },
            { topic: "Probability & proof", detail: "Uncertainty, rigorous reasoning, and mathematical structure" }
        ]
    },
    {
        subject: "Computer Science",
        items: [
            { topic: "Algorithms & complexity", detail: "Graph algorithms, optimization, and computational efficiency" },
            { topic: "Data structures & design", detail: "Organizing information and building maintainable systems" },
            { topic: "Machine learning foundations", detail: "Models, evaluation, and the role of data" }
        ]
    },
    {
        subject: "Engineering",
        items: [
            { topic: "Robotics & control", detail: "Feedback loops, motion, and autonomous behavior" },
            { topic: "Sensors & embedded systems", detail: "Connecting hardware, measurements, and software" },
            { topic: "Design & optimization", detail: "Prototyping, testing, and engineering trade-offs" }
        ]
    },
    {
        subject: "Chess",
        items: [
            { topic: "Opening preparation", detail: "Plans, pawn structures, and strategic transitions" },
            { topic: "Calculation & evaluation", detail: "Candidate moves, tactical variations, and positional judgment" },
            { topic: "Endgames & analysis", detail: "Conversion techniques and reviewing critical decisions" },
            { topic: "Middlegame strategy", detail: "Piece coordination, imbalances, and long-term plans" },
            { topic: "Defensive technique", detail: "Recognizing threats, creating counterplay, and finding resources" },
            { topic: "Tournament decision-making", detail: "Time management, preparation, and practical choices" }
        ]
    }
];

const goals = [
    { title: "Publish weekly STEM learning notes.", href: "#blog" },
    { title: "Complete a deeper calculus problem set track.", href: "#competitions" },
    { title: "Build one simulation-backed science mini-project each month.", href: "#robotics" }
];

export default function LearningSection() {
    return (
        <Section id="learning" compactVerticalSpacing aria-labelledby="learning-heading">
            <div className="max-w-3xl">
                <p className="section-kicker">Learning</p>
                <h2 id="learning-heading" className="section-title">Books, notes, courses, and active learning goals.</h2>
                <p className="section-lead">
                    I document what I learn so ideas can compound across projects, competitions, and long-term STEM goals.
                </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-[2rem] border border-slate-700 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-3 shadow-[0_18px_48px_rgba(15,23,42,0.22)] sm:p-8">
                <div className="flex flex-col gap-5 border-b border-slate-700 pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-300">Currently Exploring</p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">Winter 2026 - Spring 2027</h3>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">Exploring advanced ideas across science, mathematics, technology, and chess.</p>
                    </div>
                    <p className="self-start rounded-full border border-slate-600 bg-slate-800 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-100 sm:self-auto">5 areas of study</p>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                    {currentExplorations.map((area, index) => (
                        <article key={area.subject} className={`rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:p-5 xl:col-span-2 ${index === 4 ? "md:col-span-2" : ""} ${index >= 3 ? "xl:col-span-3" : ""}`}>
                            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-700">Area {String(index + 1).padStart(2, "0")}</p>
                                    <h4 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">{area.subject}</h4>
                                </div>
                                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                            </div>
                            <ul className={`mt-4 space-y-4 ${area.subject === "Chess" ? "sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4 sm:space-y-0" : ""}`}>
                                {area.items.map((item) => (
                                    <li key={item.topic} className="flex gap-3">
                                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                                        <div>
                                            <p className="text-sm font-semibold leading-5 text-slate-900">{item.topic}</p>
                                            <p className="mt-1 text-xs leading-5 text-slate-600">{item.detail}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </div>

            <div className="mt-10">
                <div className="mb-6 max-w-3xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-200">Aarush&apos;s STEM Library</p>
                    <h3 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white">Ten books that shaped how I think.</h3>
                </div>

                <div className="grid gap-6">
                    {library.map((book) => (
                        <article key={book.title} className="interactive-card glass-card rounded-[2rem] p-5 ui-transition hover:border-cyan-400/30 sm:p-6">
                            <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
                                <BookCarousel title={book.title} short={book.short} cover={book.cover} favoriteConcept={book.favoriteConcept} ideas={book.ideas} coverImage={"coverImage" in book ? book.coverImage : undefined} />

                                <div className="min-w-0">
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-800">{book.author}</p>
                                            <h4 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{book.title}</h4>
                                        </div>
                                        <div className="rounded-full border border-teal-700/30 bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-900">
                                            {book.rating}/10
                                        </div>
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600">Completed</p>
                                            <p className="mt-2 text-sm font-medium text-slate-900">{book.completed}</p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600">Favorite concept</p>
                                            <p className="mt-2 text-sm font-medium text-slate-900">{book.favoriteConcept}</p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600">Overall</p>
                                            <p className="mt-2 text-sm font-medium text-slate-900">Strong read</p>
                                        </div>
                                    </div>

                                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                                        <div className="rounded-[1.5rem] border border-teal-200 bg-teal-50 p-4">
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-teal-800">Three ideas I learned</p>
                                            <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-700">
                                                {book.ideas.map((idea) => (
                                                    <li key={idea} className="flex gap-2">
                                                        <span aria-hidden="true" className="mt-2 text-teal-700">•</span>
                                                        <span>{idea}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-4">
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-800">How it changed my thinking</p>
                                            <p className="mt-3 text-sm leading-7 text-slate-700">{book.reflection}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <article className="interactive-card glass-card mt-10 rounded-3xl p-6 ui-transition hover:border-cyan-400/30">
                <h3 className="text-xl font-semibold text-white">Courses & Current Goals</h3>
                <ul className="mt-5 grid gap-3">
                    {courses.map((course) => (
                        <li key={course.title} className="glass-card-soft rounded-xl px-3 py-2 text-sm text-slate-800">
                            <a
                                href={course.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${course.title} (opens in a new tab)`}
                                className="block font-medium ui-transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80"
                            >
                                {course.title}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">Current Learning Goals</p>
                    <ul className="mt-3 grid gap-3">
                        {goals.map((goal) => (
                            <li key={goal.title} className="rounded-xl border border-cyan-300/24 bg-cyan-400/8 px-3 py-2 text-sm text-cyan-100">
                                <a
                                    href={goal.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ui-transition hover:text-cyan-50"
                                >
                                    {goal.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </article>
        </Section>
    );
}
