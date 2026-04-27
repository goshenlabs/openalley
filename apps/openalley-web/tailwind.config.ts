import type { Config } from "tailwindcss";
import baseConfig from "@openalley/config/tailwind";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: baseConfig.theme,
  plugins: baseConfig.plugins
};

export default config;
