import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#172b3a",
      dark: "#0e1d28",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#8c622b",
      light: "#c49a61",
      contrastText: "#ffffff",
    },
    text: {
      primary: "#172b3a",
      secondary: "#52626d",
    },
    background: {
      default: "#ffffff",
      paper: "#ffffff",
    },
  },
  typography: {
    fontFamily: "'DM Sans', sans-serif",
    h1: { fontFamily: "'Playfair Display', serif" },
    h2: { fontFamily: "'Playfair Display', serif" },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
});

export default theme;
