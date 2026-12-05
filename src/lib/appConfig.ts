export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "88",
  APP_SLUG: "fastwater",
  APP_NAME: "Fasting & Hydration Timer",
  APP_SHORT_NAME: "FastWater",
  APP_TAGLINE: "Offline 16:8 / 18:6 / 20:4 intermittent fasting wheel and one-tap daily water intake tracker.",
  CATEGORY: "utilities",
  DEFAULT_THEME: "editorial-warm" as Theme,
};
