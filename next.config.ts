import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@remotion/bundler", "@remotion/renderer", "yazl"],
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
