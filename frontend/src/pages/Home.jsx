import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { fetchProperties } from "../api/client";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import PropertyCard from "../components/PropertyCard";
import SEO from "../components/SEO";

export default function Home() {
  const location = useLocation();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchProperties({}, controller.signal)
      .then((data) => {
        setFeatured(data.slice(0, 6));
        setError("");
      })
      .catch((err) => {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
        setError(
          err.response?.data?.message ||
            "Unable to load featured properties right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  const structuredData = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      name: "EstateHub",
      description:
        "Property rental and resale agency offering verified apartments, villas, houses, plots, and commercial spaces with online visit booking.",
      areaServed: "India",
      url: typeof window !== "undefined" ? window.location.origin : "",
    }),
    []
  );

  return (
    <>
      <SEO
        title="Rental & Resale Properties"
        description="Explore verified rental and resale properties on EstateHub. Compare homes, apartments, villas, and book an online visit in 3 steps."
        path="/"
        structuredData={structuredData}
      />

      <Navbar />

      <main id="main-content">
        <Hero />

        <section
          className="properties-section"
          id="properties"
          aria-labelledby="featured-heading"
        >
          <div className="section-heading">
            <p className="section-tag">EXPLORE PROPERTIES</p>
            <h2 id="featured-heading">Featured Properties</h2>
            <p>
              Explore our handpicked collection of available properties for
              buying and renting.
            </p>
          </div>

          {loading ? (
            <div
              className="property-grid"
              role="status"
              aria-label="Loading featured properties"
            >
              {[1, 2, 3].map((item) => (
                <Box
                  key={item}
                  sx={{
                    border: "1px solid #e8eaec",
                    borderRadius: "9px",
                    overflow: "hidden",
                    p: 2,
                  }}
                >
                  <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
                  <Skeleton variant="text" width="45%" height={34} sx={{ mt: 2 }} />
                  <Skeleton variant="text" width="80%" height={28} />
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="rectangular" height={38} sx={{ mt: 2, borderRadius: 1 }} />
                </Box>
              ))}
            </div>
          ) : error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={handleRetry}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          ) : featured.length === 0 ? (
            <Box className="empty-properties">
              <Typography variant="h6">
                No featured properties available right now
              </Typography>
              <Typography color="text.secondary">
                Check back soon or explore our full listings page for updates.
              </Typography>
              <Button component={Link} to="/properties" variant="contained">
                Browse Listings
              </Button>
            </Box>
          ) : (
            <>
              <div className="property-grid">
                {featured.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              <Box sx={{ textAlign: "center", mt: 5 }}>
                <Button
                  component={Link}
                  to="/properties"
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: "#172b3a",
                    color: "#172b3a",
                    px: 4,
                    py: 1.25,
                  }}
                >
                  View All Properties
                </Button>
              </Box>
            </>
          )}
        </section>

        <section
          className="about-section"
          id="about"
          aria-labelledby="about-heading"
        >
          <div>
            <p className="section-tag">ABOUT ESTATEHUB</p>
            <h2 id="about-heading">Making Your Property Journey Easier</h2>
            <p>
              Whether you are buying your first home or looking for a rental
              property, we help you discover verified listings and schedule a
              property visit online with instant confirmation.
            </p>
          </div>

          <div className="about-stats">
            <div>
              <h3>500+</h3>
              <p>Properties Listed</p>
            </div>
            <div>
              <h3>300+</h3>
              <p>Happy Clients</p>
            </div>
            <div>
              <h3>5+</h3>
              <p>Years Experience</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
