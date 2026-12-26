import type { NextConfig } from "next";

const pages = process.env.AIHUB_PAGES === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["better-sqlite3"],
  env: { NEXT_PUBLIC_BASE_PATH: pages ? "/aihub" : "" },
  ...(pages ? { output: "export", basePath: "/aihub", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
