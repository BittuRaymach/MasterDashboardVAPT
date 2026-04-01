// Color Design Tokens Export
export const tokensDark = {
  grey: {
    0: "#ffffff",
    10: "#f6f6f6",
    50: "#f0f0f0",
    100: "#e0e0e0",
    200: "#c2c2c2",
    300: "#a3a3a3",
    400: "#858585",
    500: "#666666",
    600: "#525252",
    700: "#3d3d3d",
    800: "#292929",
    900: "#141414",
    1000: "#000000",
  },
  primary: {
    // Air India Express Orange
    50: "#fff2e6",
    100: "#ffe4cc",
    200: "#ffcc99",
    300: "#ffb366",
    400: "#ff9933",
    500: "#ff8000",
    600: "#cc6600",
    700: "#994d00",
    800: "#663300",
    900: "#331a00",
  },
  secondary: {
    // Complementary Turquoise (Express Ice Blue)
    50: "#e0f7ff",
    100: "#b3ecff",
    200: "#80e1ff",
    300: "#4dd6ff",
    400: "#1accff",
    500: "#00bfff",
    600: "#0099cc",
    700: "#007399",
    800: "#004d66",
    900: "#002633",
  },
};

// Function that reverses the color palette
const reverseTokens = (tokens) =>
  Object.fromEntries(
    Object.entries(tokens).map(([key, val]) => [
      key,
      Object.fromEntries(
        Object.entries(val).map(([k], i, arr) => [
          k,
          arr[arr.length - 1 - i][1],
        ])
      ),
    ])
  );

export const tokensLight = reverseTokens(tokensDark);

// MUI Theme Settings
export const themeSettings = (mode) => ({
  palette: {
    mode,
    ...(mode === "dark"
      ? {
          // Palette values for dark mode
          primary: {
            ...tokensDark.primary,
            main: tokensDark.primary[400],
            light: tokensDark.primary[300],
          },
          secondary: {
            ...tokensDark.secondary,
            main: tokensDark.secondary[300],
            light: tokensDark.secondary[400],
          },
          neutral: {
            ...tokensDark.grey,
            main: tokensDark.grey[500],
          },
          background: {
            default: tokensDark.primary[600],
            alt: tokensDark.primary[500],
          },
        }
      : {
          // Palette values for light mode
          primary: {
            ...tokensLight.primary,
            main: tokensLight.primary[400],
            light: tokensLight.primary[300],
          },
          secondary: {
            ...tokensLight.secondary,
            main: tokensLight.secondary[600],
            light: tokensLight.secondary[700],
          },
          neutral: {
            ...tokensLight.grey,
            main: tokensLight.grey[500],
          },
          background: {
            default: tokensLight.grey[0],
            alt: tokensLight.grey[50],
          },
        }),
  },
  typography: {
    fontFamily: ["Montserrat", "sans-serif"].join(","),
    fontSize: 12,
    h1: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 40,
      fontWeight: 700,
    },
    h2: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 32,
      fontWeight: 600,
    },
    h3: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 24,
      fontWeight: 500,
    },
    h4: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 20,
      fontWeight: 500,
    },
    h5: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 16,
      fontWeight: 400,
    },
    h6: {
      fontFamily: "Montserrat, sans-serif",
      fontSize: 14,
      fontWeight: 400,
    },
  },
});
