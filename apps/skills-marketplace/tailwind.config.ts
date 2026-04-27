import type { Config } from "tailwindcss";
import baseConfig from "@openalley/config/tailwind";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
    "../../packages/data/src/**/*.{ts,tsx}",
    "../../packages/web3/src/**/*.{ts,tsx}",
    "../../packages/types/src/**/*.{ts,tsx}"
  ],
  theme: baseConfig.theme,
  plugins: baseConfig.plugins
};

export default config;
