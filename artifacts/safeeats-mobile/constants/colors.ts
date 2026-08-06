/**
 * SafeEats design tokens — derived from the sibling web artifact (artifacts/safeeats/src/index.css).
 * Sage green primary, sky blue secondary, warm off-white background.
 */

const colors = {
  light: {
    // Core surfaces
    background: '#f8faf8',
    foreground: '#252d38',

    // Cards / elevated surfaces
    card: '#ffffff',
    cardForeground: '#252d38',

    // Primary action — sage green
    primary: '#4a9968',
    primaryForeground: '#ffffff',

    // Secondary — sky blue
    secondary: '#6abcd8',
    secondaryForeground: '#0f3d52',

    // Muted / subdued elements
    muted: '#eaf0eb',
    mutedForeground: '#6b7a84',

    // Accent highlights
    accent: '#d7eddf',
    accentForeground: '#285e3a',

    // Destructive
    destructive: '#ef4444',
    destructiveForeground: '#ffffff',

    // Borders and inputs
    border: '#d3e4da',
    input: '#d3e4da',

    // SafeEats extended palette
    sage50: '#f2f8f4',
    sage100: '#dff0e5',
    sage200: '#bfe0cb',
    sage500: '#4a9968',
    sage600: '#357a51',
    sky100: '#e0f2fe',
    sky500: '#0ea5e9',
    amber: '#f97316',
  },

  dark: {
    background: '#0f1a13',
    foreground: '#e8f0eb',
    card: '#1a2b1e',
    cardForeground: '#e8f0eb',
    primary: '#63ad82',
    primaryForeground: '#0f1a13',
    secondary: '#38bdf8',
    secondaryForeground: '#ffffff',
    muted: '#1f2d22',
    mutedForeground: '#8fa899',
    accent: '#1f2d22',
    accentForeground: '#93c9a8',
    destructive: '#f87171',
    destructiveForeground: '#ffffff',
    border: '#2a3d2e',
    input: '#2a3d2e',
    sage50: '#1a2b1e',
    sage100: '#1f3524',
    sage200: '#2a4430',
    sage500: '#63ad82',
    sage600: '#4a9968',
    sky100: '#0c2a3d',
    sky500: '#38bdf8',
    amber: '#fb923c',
  },

  // Border radius in px — matches web --radius: 0.625rem = 10px
  radius: 10,
};

export default colors;
