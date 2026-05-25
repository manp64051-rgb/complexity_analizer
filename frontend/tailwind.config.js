export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        bg: "#07070e",
        surface: "#0f0f1a",
        border: "#1a1a2e",
        accent: "#00e5ff",
        accent2: "#7c3aed",
        accent3: "#f59e0b",
        muted: "#52526e",
        text: "#dde1f0",
      },
    },
  },
  plugins: [],
};
