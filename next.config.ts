import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Native sqlite bindings cannot be bundled by Next.
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
