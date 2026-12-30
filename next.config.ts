import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/journal-notifications": ["./content/journal/**/*.md"],
    "/lab-journal/feed.xml": ["./content/journal/**/*.md"],
    "/api/playground-runtime/[file]": ["./node_modules/pyodide/{pyodide.js,pyodide.asm.js,pyodide.asm.wasm,python_stdlib.zip,pyodide-lock.json}"],
  },
};

export default nextConfig;
