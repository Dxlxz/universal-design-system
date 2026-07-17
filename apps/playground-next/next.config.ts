import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@uds/react"],
  // Workspace CSS packages are plain CSS files — no need to transpile.
};

export default nextConfig;
