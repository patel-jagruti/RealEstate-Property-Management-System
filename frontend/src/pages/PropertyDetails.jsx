import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { fetchPropertyById } from "../api/client";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import SEO from "../components/SEO";
import {
  FALLBACK_PROPERTY_IMAGE,
  formatPrice,
  getListingLabel,
  getPropertyTypeLabel,
} from "../utils/formatters";

export default function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState(id ? "" : "Property not found.");
  const [notFound, setNotFound] = useState(!id);
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();

    fetchPropertyById(id, controller.signal)
      .then((data) => {
        setProperty(data);
        setError("");
        setNotFound(false);
      })
      .catch((err) => {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
        if (err.response?.status === 404) {
          setNotFound(true);
          setError("Property not found.");
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load property details. Please try again."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const structuredData = useMemo(() => {
    if (!property) return null;
    return {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: property.title,
      description: property.description,
      image: property.imageUrl || FALLBACK_PROPERTY_IMAGE,
      url:
        typeof window !== "undefined"
          ? `${window.location.origin}/properties/${property.id}`
          : `/properties/${property.id}`,
      offers: {
        "@type": "Offer",
        price: Number(property.price),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      },
    };
  }, [property]);

  return (
    <>
      <SEO
        title={
          property
            ? `${property.title} — ${property.location}`
            : notFound
            ? "Property Not Found"
            : "Property Details"
        }
        description={
          property
            ? `${getListingLabel(property.listingType)} ${getPropertyTypeLabel(
                property.propertyType
              )} in ${property.location} for ${formatPrice(
                property.price,
                property.listingType
              )}. ${property.description.slice(0, 110)}`
            : "View property details and schedule an online visit with EstateHub."
        }
        path={`/properties/${id || ""}`}
        image={property?.imageUrl || FALLBACK_PROPERTY_IMAGE}
        noIndex={notFound}
        structuredData={structuredData}
      />

      <Navbar />

      <main id="main-content" className="details-page">
        {loading ? (
          <Box
            role="status"
            aria-label="Loading property details"
            sx={{
              minHeight: "60vh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : error || !property ? (
          <Box className="property-not-found">
            <h1>{notFound ? "Property Not Found" : "Unable to Load Property"}</h1>

            <p>{error || "The property you are looking for does not exist."}</p>

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
              {!notFound && (
                <Button variant="outlined" onClick={handleRetry}>
                  Retry
                </Button>
              )}

              <Button component={Link} to="/properties" variant="contained">
                Back to Properties
              </Button>
            </Box>
          </Box>
        ) : (
          <div className="details-container">
            <nav className="details-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/properties">Properties</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{property.title}</span>
            </nav>

            <div className="details-image">
              <img
                src={property.imageUrl || FALLBACK_PROPERTY_IMAGE}
                alt={`${property.title} in ${property.location}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                }}
              />

              <Chip
                label={getListingLabel(property.listingType)}
                className="details-status"
              />
            </div>

            <div className="details-layout">
              <section className="details-main">
                <p className="section-tag">
                  {getPropertyTypeLabel(property.propertyType)}
                </p>

                <h1>{property.title}</h1>

                <p className="details-location">
                  <LocationOnOutlinedIcon aria-hidden="true" />
                  <span>{property.location}</span>
                </p>

                <div className="details-features">
                  <div>
                    <BedOutlinedIcon aria-hidden="true" />
                    <strong>{property.bedrooms}</strong>
                    <span>Bedrooms</span>
                  </div>

                  <div>
                    <BathtubOutlinedIcon aria-hidden="true" />
                    <strong>{property.bathrooms}</strong>
                    <span>Bathrooms</span>
                  </div>

                  <div>
                    <SquareFootOutlinedIcon aria-hidden="true" />
                    <strong>{property.area}</strong>
                    <span>Square Feet</span>
                  </div>
                </div>

                {property.address && (
                  <div className="details-description">
                    <h2>Property Address</h2>
                    <p>{property.address}</p>
                  </div>
                )}

                <div className="details-description">
                  <h2>Property Description</h2>
                  <p>{property.description}</p>
                </div>

                <div className="details-amenities">
                  <h2>Visit &amp; Enquiry Information</h2>

                  <Alert severity="info">
                    Schedule a guided visit online to inspect the property,
                    review neighborhood amenities, and discuss terms directly with
                    our agency team.
                  </Alert>
                </div>
              </section>

              <aside className="details-booking-card" aria-label="Booking summary">
                <p>Property Price</p>

                <h2>{formatPrice(property.price, property.listingType)}</h2>

                <Chip label={getListingLabel(property.listingType)} />

                <Button
                  fullWidth
                  variant="contained"
                  className="book-visit-button"
                  component={Link}
                  to={`/booking/${property.id}`}
                >
                  Book a Visit
                </Button>

                <p className="booking-note">
                  Complete our 3-step enquiry form to reserve your visit slot
                  and receive an email confirmation.
                </p>
              </aside>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
