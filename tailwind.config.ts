import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // theme colours come from CSS variables (see src/lib/themes.ts) so every theme can recolour the invitation
        ivory: { DEFAULT: "rgb(var(--c-ivory) / <alpha-value>)", deep: "rgb(var(--c-ivory-deep) / <alpha-value>)" },
        // haldi / marigold yellow and gulabi / rani pink accents
        marigold: { light: "#FBE4AE", DEFAULT: "#EFA92E", deep: "#C97D0A" },
        rani: { light: "#FAE0DD", DEFAULT: "#E07B92", deep: "#B8435A" },
        champagne: "rgb(var(--c-champagne) / <alpha-value>)",
        sand: "rgb(var(--c-sand) / <alpha-value>)",
        gold: { light: "rgb(var(--c-gold-light) / <alpha-value>)", DEFAULT: "rgb(var(--c-gold) / <alpha-value>)", deep: "rgb(var(--c-gold-deep) / <alpha-value>)" },
        maroon: { light: "rgb(var(--c-maroon-light) / <alpha-value>)", DEFAULT: "rgb(var(--c-maroon) / <alpha-value>)", deep: "rgb(var(--c-maroon-deep) / <alpha-value>)" },
        ink: { DEFAULT: "rgb(var(--c-ink) / <alpha-value>)", soft: "rgb(var(--c-ink-soft) / <alpha-value>)" },
        blush: { DEFAULT: "#EFC9C3", deep: "#D99A93" },
        leaf: "#7D8A5A",
        // Softmond site (dark): night, kohl, ivory text, ash, marigold
        night: "#0C0B0A",
        kohl: "#171512",
        bone: "#ECE4D6",
        ash: "#9A9184",
        marigold2: "#F1A532",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "var(--font-deva)", "var(--font-guru)", "Georgia", "serif"],
        script: ["var(--font-script-s)", "var(--font-script)", "var(--font-script-hi)", "var(--font-script-pa)", "cursive"],
        display: ["var(--font-display)", "var(--font-deva)", "var(--font-guru)", "serif"],
        deva: ["var(--font-deva)", "var(--font-guru)", "serif"],
        // Softmond's own pages
        didone: ["var(--font-didone)", "Didot", "Georgia", "serif"],
        ui: ["var(--font-ui)", "var(--font-deva)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 0 rgba(184,146,90,0.25), 0 18px 40px -24px rgba(86,20,32,0.35)",
        soft: "0 10px 30px -18px rgba(59,42,32,0.45)",
      },
      keyframes: {
        sway: { "0%,100%": { transform: "rotate(-3deg)" }, "50%": { transform: "rotate(3deg)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        fall: {
          "0%": { transform: "translate3d(0,-10vh,0) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "0.9" },
          "100%": { transform: "translate3d(var(--drift),110vh,0) rotate(var(--spin))", opacity: "0" },
        },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        flicker: { "0%,100%": { transform: "scaleY(1)", opacity: "1" }, "50%": { transform: "scaleY(1.12)", opacity: ".85" } },
      },
      animation: {
        sway: "sway 5s ease-in-out infinite",
        "spin-slow": "spinSlow 80s linear infinite",
        shimmer: "shimmer 6s linear infinite",
        flicker: "flicker 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
