import type { Config } from "tailwindcss";
export default { darkMode: "class", content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: { colors: { ink: "#173F45", sun: "#F2A93B", mist: "#EEF4F3" } } } } satisfies Config;
