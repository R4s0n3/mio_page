import { type Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

export default {
  content: ["./src/**/*.tsx"],
  theme: {
    extend: {
      colors: {
        mio: {
          bg: "var(--mio-bg)",
          "surface-1": "var(--mio-surface-1)",
          "surface-2": "var(--mio-surface-2)",
          "surface-3": "var(--mio-surface-3)",
          border: "var(--mio-border)",
          "border-strong": "var(--mio-border-strong)",
          ink: "var(--mio-ink)",
          "ink-muted": "var(--mio-ink-muted)",
          "ink-whisper": "var(--mio-ink-whisper)",
          accent: "var(--mio-accent)",
          "accent-strong": "var(--mio-accent-strong)",
          "accent-ink": "var(--mio-accent-ink)",
          "on-accent": "var(--mio-on-accent)",
          danger: "var(--mio-danger)",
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
