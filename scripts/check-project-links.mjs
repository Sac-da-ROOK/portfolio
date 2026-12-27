import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/projects.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exports = {};
runInNewContext(compiled, { exports });

let failures = 0;
async function get(url, label) {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        console.log(`OK ${label}: ${url}`);
        return await response.text();
    } catch (error) {
        failures++;
        console.error(`FAIL ${label}: ${url} — ${error instanceof Error ? error.message : String(error)}`);
        return null;
    }
}

for (const project of exports.projects) {
    if (project.repo) {
        try {
            const repo = new URL(project.repo);
            if (repo.protocol !== "https:" || repo.hostname !== "github.com" || repo.pathname.split("/").filter(Boolean).length !== 2) {
                throw new Error("expected a GitHub repository URL, not a profile");
            }
            await get(project.repo, `${project.slug} repository`);
        } catch (error) {
            failures++;
            console.error(`FAIL ${project.slug} repository: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    const demo = project.href ? await get(project.href, `${project.slug} demo`) : null;
    if (project.sourceSnapshot && project.repo) {
        const repo = new URL(project.repo);
        const rawUrl = `https://raw.githubusercontent.com${repo.pathname}/${project.sourceSnapshot.commit}/index.html`;
        const snapshot = await get(rawUrl, `${project.slug} source snapshot`);
        if (snapshot !== null && demo !== null && snapshot !== demo) {
            failures++;
            console.error(`FAIL ${project.slug}: demo HTML differs from the recorded source snapshot`);
        }
        if (snapshot !== null) {
            const lineCount = snapshot.split("\n").length;
            for (const highlight of project.sourceSnapshot.highlights) {
                const match = /^L(\d+)-L(\d+)$/.exec(highlight.lines);
                if (!match || Number(match[1]) > Number(match[2]) || Number(match[2]) > lineCount) {
                    failures++;
                    console.error(`FAIL ${project.slug}: invalid highlight range ${highlight.lines}`);
                }
            }
        }
    }
}

if (failures) {
    console.error(`${failures} project link or snapshot check(s) failed.`);
    process.exitCode = 1;
} else {
    console.log("All project links and recorded snapshots passed.");
}
