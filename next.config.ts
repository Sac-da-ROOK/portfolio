import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/journal-notifications": ["./content/journal/**/*.md"],
  },
};

export default nextConfig;
