import type { Config } from "tailwindcss";

const baseConfig: Pick<Config, "theme" | "plugins"> = {
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        moss: "#08645f",
        mint: "#dff5ef",
        frost: "#eef7fb",
        paper: "#fbfaf6",
        line: "#dbe4de",
        amber: "#d98719"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(9, 38, 45, 0.12)",
        soft: "0 10px 30px rgba(9, 38, 45, 0.08)"
      }
    }
  },
  plugins: []
};

export default baseConfig;
