// Mirrored from website/src/ui/tokens.css. Keep in sync if the site rebrands.
// This file intentionally has no imports — Remotion's build is isolated from
// the Astro website's build.

export const colors = {
  bgDeep: "#0a0a0f",
  bgTerminal: "#4f4f4f",
  bgChrome: "#3a3a3a",
  borderSubtle: "#3a3a3a",
  accent: "#ef3333",
  accentDark: "#e63636",
  accentSoft: "rgba(239, 51, 51, 0.12)",
  prompt: "#fcfc62",
  command: "#f4f1df",
  highlight: "#fcfc62",
  blockedBg: "#faf8ec",
  accentText: "#c02020",
  success: "#22c55e",
  danger: "#dc2626",
  warning: "#f59e0b",
  textPrimary: "#f4f1df",
  textMuted: "#c9c7c1",
  textDim: "#c9c7c1",
  trafficClose: "#ff5f56",
  trafficMin: "#ffbd2e",
  trafficMax: "#27c93f",
} as const;

export const fonts = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  mono: '"SF Mono", Monaco, "Cascadia Code", "Fira Code", "Consolas", monospace',
} as const;
