import type { NextConfig } from "next";

const githubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(githubPages
    ? {
        output: "export",
        basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
        trailingSlash: true,
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
        // GitHub Pages serves directory indexes automatically.
        rewrites: async () => [{ source: "/game", destination: "/game/index.html" }],
      }),
};

export default nextConfig;
