import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ["@openalley/ui", "@openalley/data", "@openalley/types", "@openalley/web3", "@openalley/config"]
};

export default nextConfig;
