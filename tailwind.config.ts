import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

// Sampled from public/flagforge-logo.png: flag and flame red, sunburst amber, flame-core cream.
// A cold near-black ground (950) up to the logo's cream (50). The site is dark only: <html class="dark">.
const rock = {
  50: "#f6efe1",
  100: "#ece6da",
  200: "#d3d8da",
  300: "#a9b5bf",
  400: "#8fa3b5",
  500: "#6a7884",
  600: "#46535e",
  700: "#2a343d",
  800: "#1b232a",
  900: "#12171c",
  950: "#0a0d10",
};
const flag = {
  50: "#fff1ef",
  100: "#ffdfdb",
  200: "#ffc2bb",
  300: "#ff968b",
  400: "#ff5b49",
  500: "#f5392c",
  600: "#cf251c",
  700: "#b01f18",
  800: "#8d1c17",
  900: "#741d19",
  950: "#400b09",
};
const spark = { ...colors.amber, 300: "#ffc93c", 400: "#feb201", 500: "#e59a00" };

const config: Config = {
  darkMode: ["class"], // enable class-based dark mode
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.ts",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        // Code and flags only, where 0/O and l/1 must not be confused. No second webfont.
        mono: ["ui-monospace", "Consolas", "monospace"],
      },
      // Flatter, quieter elevation for a minimal look.
      boxShadow: {
        md: "0 1px 3px 0 rgb(15 23 42 / 0.06)",
        lg: "0 2px 6px -1px rgb(15 23 42 / 0.08)",
        xl: "0 4px 12px -2px rgb(15 23 42 / 0.08)",
        "2xl": "0 8px 24px -6px rgb(15 23 42 / 0.12)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "var(--radius)",
        "2xl": "var(--radius)",
        "3xl": "var(--radius)",
      },
      // Logo palette: red (flag), amber (pole and sparks), and a cold neutral. Off-brand hues fold into these site-wide;
      // green/emerald stay for success and difficulty semantics.
      colors: {
        slate: rock,
        gray: rock,
        neutral: rock,
        zinc: rock,
        stone: rock,
        red: flag,
        rose: flag,
        pink: flag,
        amber: spark,
        orange: spark,
        yellow: spark,
        ember: "#f4692b",
        white: "#f6efe1",
        purple: rock,
        violet: rock,
        indigo: rock,
        blue: rock,
        sky: rock,
        cyan: rock,
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};

export default config;
