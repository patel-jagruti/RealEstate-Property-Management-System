
import axios from "axios";
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";

import { Link, useParams } from "react-router-dom";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";

const API_URL = "http://localhost:5000/api/properties";

export default function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");
        setProperty(null);

        const response = await axios.get(`${API_URL}/${id}`);

        if (active) {
          setProperty(response.data.data);
        }
      } catch (err) {
        if (active) {
          if (err.response?.status === 404) {
            setError("Property not found.");
          } else {
            setError(
              err.response?.data?.message ||
              "Unable to load property details. Please try again."
            );
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProperty();

    return () => {
      active = false;
    };
  }, [id]);

  const formatPrice = (price, listingType) => {
    const amount = Number(price);

    if (listingType === "RENT") {
      return `₹${amount.toLocaleString("en-IN")} / month`;
    }

    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    }

    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} Lac`;
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const getPropertyType = (type) => {
    return type
      ? type.charAt(0) + type.slice(1).toLowerCase()
      : "Property";
  };

  const getListingStatus = (listingType) => {
    return listingType === "SALE" ? "For Sale" : "For Rent";
  };

  const getFallbackImage = () => {
    return "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200";
  };

  return (
    <>
      <Navbar />

      {loading ? (
        <Box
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
          <h2>
            {error === "Property not found."
              ? "Property Not Found"
              : "Unable to Load Property"}
          </h2>

          <p>
            {error || "The property you are looking for does not exist."}
          </p>

          {error !== "Property not found." && (
            <Button
              variant="outlined"
              onClick={() => window.location.reload()}
              sx={{ mr: 2 }}
            >
              Retry
            </Button>
          )}

          <Button
            component={Link}
            to="/properties"
            variant="contained"
          >
            Back to Properties
          </Button>
        </Box>
      ) : (
        <main className="details-page">
          <div className="details-container">

            <div className="details-breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/properties">Properties</Link>
              <span>/</span>
              <span>{property.title}</span>
            </div>

            <div className="details-image">
              <img
                src={property.imageUrl || getFallbackImage()}
                alt={property.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getFallbackImage();
                }}
              />

              <Chip
                label={getListingStatus(property.listingType)}
                className="details-status"
              />
            </div>

            <div className="details-layout">

              <section className="details-main">

                <p className="section-tag">
                  {getPropertyType(property.propertyType)}
                </p>

                <h1>{property.title}</h1>

                <p className="details-location">
                  <LocationOnOutlinedIcon />
                  {property.location}
                </p>

                <div className="details-features">

                  <div>
                    <BedOutlinedIcon />
                    <strong>{property.bedrooms}</strong>
                    <span>Bedrooms</span>
                  </div>

                  <div>
                    <BathtubOutlinedIcon />
                    <strong>{property.bathrooms}</strong>
                    <span>Bathrooms</span>
                  </div>

                  <div>
                    <SquareFootOutlinedIcon />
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
                  <h2>Property Amenities</h2>

                  <Alert severity="info">
                    Contact our team to learn more about the
                    available amenities of this property.
                  </Alert>
                </div>

              </section>

              <aside className="details-booking-card">

                <p>Property Price</p>

                <h2>
                  {formatPrice(property.price, property.listingType)}
                </h2>

                <Chip label={getListingStatus(property.listingType)} />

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
                  Submit an enquiry to arrange a property visit.
                </p>

              </aside>

            </div>
          </div>
        </main>
      )}

      <Footer />
    </>
  );
}
