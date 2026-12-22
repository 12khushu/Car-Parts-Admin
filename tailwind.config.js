// /** @type {import('tailwindcss').Config} */
// export default {
//   content: [],
//   theme: {
//     extend: {},
//   },
//   plugins: [],
// }

// /** @type {import('tailwindcss').Config} */
// export default {
//   content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
//   theme: {
//     extend: {
//       colors: {
//         success: "#15803D",
//         "on-success": "#FFFFFF",
//         "success-container": "#DCFCE7",
//         "on-success-container": "#14532D",
//         warning: "#B45309",
//         "on-warning": "#FFFFFF",
//         "warning-container": "#FEF3C7",
//         "on-warning-container": "#78350F",
//         "light-primary": "#004541",
//         "light-on-primary": "#FFFFFF",
//         "light-primary-container": "#115E59",
//         "light-on-primary-container": "#91D5CE",
//         "light-secondary": "#A73A00",
//         "light-on-secondary": "#FFFFFF",
//         "light-secondary-container": "#FD651E",
//         "light-on-secondary-container": "#571A00",
//         "light-error": "#BA1A1A",
//         "light-on-error": "#FFFFFF",
//         "light-error-container": "#FFDAD6",
//         "light-on-error-container": "#93000A",
//         "light-background": "#F8FAF9",
//         "light-on-background": "#191C1C",
//         "light-surface": "#F8FAF9",
//         "light-surface-container-lowest": "#FFFFFF",
//         "light-surface-container-low": "#F2F4F3",
//         "light-surface-container": "#ECEEED",
//         "light-surface-container-high": "#E6E9E8",
//         "light-on-surface": "#191C1C",
//         "light-surface-variant": "#DAE5E2",
//         "light-on-surface-variant": "#3F4947",
//         "light-outline": "#6F7977",
//         "light-outline-variant": "#BEC9C7",
//       },
//       borderRadius: {
//         sm: "6px",
//         DEFAULT: "8px",
//         md: "12px",
//         lg: "16px",
//         full: "9999px",
//       },
//       fontFamily: {
//         display: ['"Outfit"', "sans-serif"],
//         headline: ['"Outfit"', "sans-serif"],
//         title: ['"Outfit"', "sans-serif"],
//         body: ['"Geist"', "sans-serif"],
//         label: ['"Geist"', "sans-serif"],
//         mono: ['"Geist Mono"', "monospace"],
//       },
//     },
//   },
//   plugins: [],
// };
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "light-primary": "#004541",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#115E59",
        "light-surface": "#F8FAF9",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F2F4F3",
        "light-on-surface": "#191C1C",
        "light-on-surface-variant": "#3F4947",
        "light-outline-variant": "#BEC9C7",
        "light-error": "#BA1A1A",
        "light-error-container": "#FFDAD6",
        "light-on-error-container": "#93000A",
        success: "#15803D",
        "success-container": "#DCFCE7",
        "on-success-container": "#14532D",
        warning: "#B45309",
        "warning-container": "#FEF3C7",
        "on-warning-container": "#78350F",
      },
    },
  },
  plugins: [],
};