
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
  Typography,
} from "@mui/material";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PropertyCard from "../components/PropertyCard";

import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";

const API_URL = "http://localhost:5000/api/properties";

export default function Properties() {
  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [listingType, setListingType] = useState("All");
  const [sort, setSort] = useState("default");
  const [maxPrice, setMaxPrice] = useState(20000000);

  // Fetch properties from backend
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(API_URL);

        setProperties(response.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load properties. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // Format property price
  const formatPrice = (price, listingType) => {
    const amount = Number(price);

    if (listingType === "RENT") {
      return `₹${amount.toLocaleString("en-IN")} / month`;
    }

    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} Lac`;
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  };

  // Filter and sort properties
  const filteredProperties = useMemo(() => {
    let result = properties.filter((property) => {
      const matchesLocation = property.location
        .toLowerCase()
        .includes(location.trim().toLowerCase());

      const matchesType =
        propertyType === "All" ||
        property.propertyType === propertyType.toUpperCase();

      const matchesListing =
        listingType === "All" ||
        property.listingType === listingType.toUpperCase();

      const matchesPrice = Number(property.price) <= maxPrice;

      return (
        matchesLocation &&
        matchesType &&
        matchesListing &&
        matchesPrice
      );
    });

    if (sort === "low") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sort === "high") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    return result;
  }, [
    properties,
    location,
    propertyType,
    listingType,
    sort,
    maxPrice,
  ]);

  const propertiesWithFormattedPrice = filteredProperties.map(
    (property) => ({
      ...property,
      price: formatPrice(property.price, property.listingType),
      type: property.propertyType,
      image: property.imageUrl,
      status:
        property.listingType === "SALE"
          ? "For Sale"
          : "For Rent",
    })
  );

  const resetFilters = () => {
    setLocation("");
    setPropertyType("All");
    setListingType("All");
    setSort("default");
    setMaxPrice(20000000);
  };

  return (
    <>
      <Navbar />

      <main className="listing-page">
        <section className="listing-hero">
          <p className="section-tag">FIND YOUR NEXT PROPERTY</p>

          <h1>Explore Our Properties</h1>

          <p>
            Discover properties that match your lifestyle,
            budget and location.
          </p>
        </section>

        <section className="listing-container">
          <div className="listing-heading">
            <div>
              <h2>Available Properties</h2>

              <p>
                {loading
                  ? "Loading properties..."
                  : `${filteredProperties.length} properties found`}
              </p>
            </div>

            <Button
              variant="outlined"
              startIcon={<TuneIcon />}
              onClick={resetFilters}
            >
              Reset Filters
            </Button>
          </div>

          <div className="filter-panel">
            <div className="filter-field">
              <TextField
                fullWidth
                label="Search Location"
                placeholder="e.g. Satellite"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                InputProps={{
                  endAdornment: <SearchIcon color="action" />,
                }}
              />
            </div>

            <div className="filter-field">
              <FormControl fullWidth>
                <InputLabel>Listing Type</InputLabel>

                <Select
                  value={listingType}
                  label="Listing Type"
                  onChange={(e) => setListingType(e.target.value)}
                >
                  <MenuItem value="All">All Properties</MenuItem>
                  <MenuItem value="SALE">Buy</MenuItem>
                  <MenuItem value="RENT">Rent</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="filter-field">
              <FormControl fullWidth>
                <InputLabel>Property Type</InputLabel>

                <Select
                  value={propertyType}
                  label="Property Type"
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  <MenuItem value="All">All Types</MenuItem>
                  <MenuItem value="APARTMENT">Apartment</MenuItem>
                  <MenuItem value="HOUSE">House</MenuItem>
                  <MenuItem value="VILLA">Villa</MenuItem>
                  <MenuItem value="PLOT">Plot</MenuItem>
                  <MenuItem value="COMMERCIAL">Commercial</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="filter-field">
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>

                <Select
                  value={sort}
                  label="Sort By"
                  onChange={(e) => setSort(e.target.value)}
                >
                  <MenuItem value="default">Recommended</MenuItem>
                  <MenuItem value="low">Price: Low to High</MenuItem>
                  <MenuItem value="high">Price: High to Low</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="price-filter">
              <Typography fontWeight={600}>
                Maximum Price: ₹{maxPrice.toLocaleString("en-IN")}
              </Typography>

              <Slider
                value={maxPrice}
                onChange={(_, value) => setMaxPrice(value)}
                min={20000}
                max={20000000}
                step={100000}
                valueLabelDisplay="auto"
                aria-label="Maximum property price"
              />
            </div>
          </div>

          <div className="active-filters">
            {listingType !== "All" && (
              <Chip
                label={listingType === "SALE" ? "Buy" : "Rent"}
                onDelete={() => setListingType("All")}
              />
            )}

            {propertyType !== "All" && (
              <Chip
                label={propertyType}
                onDelete={() => setPropertyType("All")}
              />
            )}

            {location && (
              <Chip
                label={location}
                onDelete={() => setLocation("")}
              />
            )}
          </div>

          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                padding: 6,
              }}
            >
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          ) : filteredProperties.length > 0 ? (
            <div className="property-grid">
              {propertiesWithFormattedPrice.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          ) : (
            <Box className="empty-properties">
              <Typography variant="h5">
                No properties found
              </Typography>

              <Typography color="text.secondary">
                {properties.length === 0
                  ? "There are currently no available properties."
                  : "Try changing your search or filters."}
              </Typography>

              <Button
                onClick={resetFilters}
                variant="contained"
                sx={{ mt: 2 }}
              >
                Clear Filters
              </Button>
            </Box>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
