import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import SEO from "../components/SEO";

export default function NotFound() {
  return (
    <>
      <SEO
        title="Page Not Found"
        description="The page you requested could not be found on EstateHub."
        noIndex
      />
      <Navbar />
      <main id="main-content">
        <Box className="property-not-found" sx={{ minHeight: "65vh" }}>
          <Typography variant="h3" component="h1">
            404 — Page Not Found
          </Typography>
          <Typography color="text.secondary">
            The page you are looking for does not exist or may have been moved.
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button component={Link} to="/" variant="outlined">
              Go Home
            </Button>
            <Button component={Link} to="/properties" variant="contained">
              Explore Properties
            </Button>
          </Box>
        </Box>
      </main>
      <Footer />
    </>
  );
}
