/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'IBM Plex Mono'", "monospace"],
      },
      colors: {
        terminal: {
          bg:       "#070d1a",
          surface:  "#0d1626",
          border:   "#1a2640",
          muted:    "#1e3050",
          text:     "#e2eaf7",
          subtle:   "#6b82a8",
          accent:   "#00c896",
          accentLo: "#00c89620",
          up:       "#00c896",
          upLo:     "#00c89618",
          down:     "#f04b4b",
          downLo:   "#f04b4b18",
          highlight:"#0d2240",
        },
      },
      animation: {
        "fade-in":   "fadeIn 0.4s ease forwards",
        "slide-up":  "slideUp 0.35s ease forwards",
        "pulse-dot": "pulseDot 1.8s ease-in-out infinite",
        "shimmer":   "shimmer 1.6s linear infinite",
      },
      keyframes: {
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:  { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        pulseDot: { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.3 } },
        shimmer:  {
          from: { backgroundPosition: "-200% 0" },
          to:   { backgroundPosition:  "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
