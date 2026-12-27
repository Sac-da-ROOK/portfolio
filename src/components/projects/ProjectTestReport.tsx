import type { ProjectTestReport as Report } from "@/lib/project-testing";

export default function ProjectTestReport({ report }: { report: Report }) {
    return (
        <section id="test-report" className="rounded-[1.5rem] border border-cyan-400/15 bg-[#0d2431] p-5 sm:p-6">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] !text-cyan-100 sm:text-3xl">Test plan and observed results</h2>
            <p className="mt-4 text-base leading-7 !text-slate-100">{report.method}</p>
            <p className="mt-3 text-sm !text-slate-200">Test environment: {report.environment}</p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[60rem] border-collapse text-left text-sm leading-6">
                    <caption className="sr-only">Reproducible project tests, observations and follow-up actions</caption>
                    <thead>
                        <tr className="border-b border-cyan-400/25 !text-cyan-100">
                            {["Feature and steps", "Expected outcome", "Observed result", "Date / device", "Status", "Next action"].map((heading) => (
                                <th key={heading} scope="col" className="p-3 align-top font-semibold">{heading}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {report.cases.map((test) => (
                            <tr key={test.feature} className="border-b border-cyan-400/10 align-top !text-slate-100">
                                <th scope="row" className="p-3 font-semibold">{test.feature}<span className="mt-1 block font-normal">{test.steps}</span></th>
                                <td className="p-3">{test.expected}</td>
                                <td className="p-3">{test.actual}</td>
                                <td className="p-3">{report.environment}</td>
                                <td className="p-3 font-semibold">{test.status}</td>
                                <td className="p-3">{test.next}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {report.correction ? (
                <div className="mt-6 rounded-xl border border-cyan-400/20 bg-slate-950/30 p-4">
                    <h3 className="font-semibold !text-cyan-100">Locally tested correction</h3>
                    <p className="mt-2 text-sm leading-7 !text-slate-100">{report.correction.description}</p>
                    <a href={report.correction.patch} download className="mt-2 inline-block font-semibold !text-cyan-100 underline underline-offset-4">Download the patch</a>
                </div>
            ) : null}
            <h3 className="mt-6 font-semibold !text-cyan-100">Limitations and unresolved issues</h3>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-7 !text-slate-100">
                {report.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
            </ul>
        </section>
    );
}
