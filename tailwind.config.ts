import { type Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

export default {
  content: ["./src/**/*.tsx"],
  theme: {
    extend: {
      colors: {
        mio: {
          bg: "oklch(var(--mio-bg-channels) / <alpha-value>)",
          "surface-1": "oklch(var(--mio-surface-1-channels) / <alpha-value>)",
          "surface-2": "oklch(var(--mio-surface-2-channels) / <alpha-value>)",
          "surface-3": "oklch(var(--mio-surface-3-channels) / <alpha-value>)",
          border: "oklch(var(--mio-border-channels) / <alpha-value>)",
          "border-strong":
            "oklch(var(--mio-border-strong-channels) / <alpha-value>)",
          ink: "oklch(var(--mio-ink-channels) / <alpha-value>)",
          "ink-muted": "oklch(var(--mio-ink-muted-channels) / <alpha-value>)",
          "ink-whisper":
            "oklch(var(--mio-ink-whisper-channels) / <alpha-value>)",
          accent: "oklch(var(--mio-accent-channels) / <alpha-value>)",
          "accent-strong":
            "oklch(var(--mio-accent-strong-channels) / <alpha-value>)",
          "accent-ink": "oklch(var(--mio-accent-ink-channels) / <alpha-value>)",
          "on-accent": "oklch(var(--mio-on-accent-channels) / <alpha-value>)",
          danger: "oklch(var(--mio-danger-channels) / <alpha-value>)",
        },
      },
      fontFamily: {
        headline: ["var(--font-jersey)", ...fontFamily.sans],
        subhead: ["var(--font-russo)", ...fontFamily.sans],
        text: ["var(--font-roboto)", ...fontFamily.sans],
      },
      borderRadius: {
        card: "6px",
      },
      transitionDuration: {
        mio: "180ms",
      },
    },
  },
  plugins: [],
} satisfies Config;
