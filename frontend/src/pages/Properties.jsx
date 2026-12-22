import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Slider,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { fetchProperties } from "../api/client";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PropertyCard from "../components/PropertyCard";
import SEO from "../components/SEO";
import { formatPrice } from "../utils/formatters";

const VALID_LISTING_TYPES = new Set(["All", "SALE", "RENT"]);
const VALID_PROPERTY_TYPES = new Set([
  "All",
  "APARTMENT",
  "HOUSE",
  "VILLA",
  "PLOT",
  "COMMERCIAL",
]);
const VALID_SORTS = new Set(["default", "low", "high"]);

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialLocation = searchParams.get("location") || "";
  const initialListing = VALID_LISTING_TYPES.has(
    (searchParams.get("listingType") || "").toUpperCase()
  )
    ? searchParams.get("listingType").toUpperCase()
    : "All";
  const initialPropertyType = VALID_PROPERTY_TYPES.has(
    (searchParams.get("propertyType") || "").toUpperCase()
  )
    ? searchParams.get("propertyType").toUpperCase()
    : "All";
  const initialSort = VALID_SORTS.has(searchParams.get("sort"))
    ? searchParams.get("sort")
    : "default";

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [location, setLocation] = useState(initialLocation);
  const [propertyType, setPropertyType] = useState(initialPropertyType);
  const [listingType, setListingType] = useState(initialListing);
  const [sort, setSort] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState(null);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchProperties({}, controller.signal)
      .then((data) => {
        setProperties(data);
        setError("");
      })
      .catch((err) => {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
        setError(
          err.response?.data?.message ||
            "Unable to load properties. Please try again."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  // Keep URL query params synced with active filters
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (location.trim()) nextParams.set("location", location.trim());
    if (listingType !== "All") nextParams.set("listingType", listingType);
    if (propertyType !== "All") nextParams.set("propertyType", propertyType);
    if (sort !== "default") nextParams.set("sort", sort);
    setSearchParams(nextParams, { replace: true });
  }, [location, listingType, propertyType, sort, setSearchParams]);

  const priceCeiling = useMemo(() => {
    const highest = properties.reduce(
      (max, item) => Math.max(max, Number(item.price) || 0),
      0
    );
    return Math.max(20000000, Math.ceil(highest / 1000000) * 1000000);
  }, [properties]);

  const effectiveMaxPrice = maxPrice ?? priceCeiling;

  const filteredProperties = useMemo(() => {
    const query = location.trim().toLowerCase();
    const result = properties.filter((property) => {
      const matchesLocation =
        !query ||
        property.location.toLowerCase().includes(query) ||
        property.title.toLowerCase().includes(query);

      const matchesType =
        propertyType === "All" ||
        property.propertyType === propertyType.toUpperCase();

      const matchesListing =
        listingType === "All" ||
        property.listingType === listingType.toUpperCase();

      const matchesPrice = Number(property.price) <= effectiveMaxPrice;

      return matchesLocation && matchesType && matchesListing && matchesPrice;
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [properties, location, propertyType, listingType, sort, effectiveMaxPrice]);

  const hasActiveFilters =
    Boolean(location.trim()) ||
    propertyType !== "All" ||
    listingType !== "All" ||
    sort !== "default" ||
    (maxPrice !== null && maxPrice < priceCeiling);

  const resetFilters = () => {
    setLocation("");
    setPropertyType("All");
    setListingType("All");
    setSort("default");
    setMaxPrice(null);
  };

  return (
    <>
      <SEO
        title="Explore Properties for Sale & Rent"
        description="Browse available residential and commercial properties for sale or rent. Filter by location, property type, and budget, and schedule a visit online."
        path="/properties"
      />

      <Navbar />

      <main id="main-content" className="listing-page">
        <section className="listing-hero">
          <p className="section-tag">FIND YOUR NEXT PROPERTY</p>
          <h1>Explore Our Properties</h1>
          <p>
            Discover properties that match your lifestyle, budget, and location.
          </p>
        </section>

        <section className="listing-container" aria-label="Property listings and filters">
          <div className="listing-heading">
            <div>
              <h2>Available Properties</h2>
              <p role="status" aria-live="polite">
                {loading
                  ? "Loading properties..."
                  : `${filteredProperties.length} ${
                      filteredProperties.length === 1 ? "property" : "properties"
                    } found`}
              </p>
            </div>

            <Button
              variant="outlined"
              startIcon={<TuneIcon aria-hidden="true" />}
              onClick={resetFilters}
              disabled={!hasActiveFilters}
            >
              Reset Filters
            </Button>
          </div>

          <div className="filter-panel" role="search" aria-label="Filter properties">
            <div className="filter-field">
              <TextField
                fullWidth
                label="Search Location or Title"
                placeholder="e.g. Satellite, Villa"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                InputProps={{
                  endAdornment: <SearchIcon color="action" aria-hidden="true" />,
                }}
              />
            </div>

            <div className="filter-field">
              <FormControl fullWidth>
                <InputLabel id="listing-type-label">Listing Type</InputLabel>
                <Select
                  labelId="listing-type-label"
                  value={listingType}
                  label="Listing Type"
                  onChange={(e) => setListingType(e.target.value)}
                >
                  <MenuItem value="All">All Properties</MenuItem>
                  <MenuItem value="SALE">Buy (Resale)</MenuItem>
                  <MenuItem value="RENT">Rent</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="filter-field">
              <FormControl fullWidth>
                <InputLabel id="property-type-label">Property Type</InputLabel>
                <Select
                  labelId="property-type-label"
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
                <InputLabel id="sort-by-label">Sort By</InputLabel>
                <Select
                  labelId="sort-by-label"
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
              <Typography fontWeight={600} id="max-price-label">
                Maximum Price: {formatPrice(effectiveMaxPrice, "SALE")}
                {effectiveMaxPrice >= priceCeiling ? "+" : ""}
              </Typography>

              <Slider
                value={effectiveMaxPrice}
                onChange={(_, value) => setMaxPrice(value)}
                min={20000}
                max={priceCeiling}
                step={100000}
                valueLabelDisplay="auto"
                valueLabelFormat={(v) => `₹${v.toLocaleString("en-IN")}`}
                aria-labelledby="max-price-label"
              />
            </div>
          </div>

          <div className="active-filters" aria-label="Active filters">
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

            {location.trim() && (
              <Chip
                label={`Location: ${location.trim()}`}
                onDelete={() => setLocation("")}
              />
            )}

            {maxPrice !== null && maxPrice < priceCeiling && (
              <Chip
                label={`Up to ₹${maxPrice.toLocaleString("en-IN")}`}
                onDelete={() => setMaxPrice(null)}
              />
            )}
          </div>

          {loading ? (
            <div
              className="property-grid"
              role="status"
              aria-label="Loading property listings"
            >
              {[1, 2, 3, 4, 5, 6].map((item) => (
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
          ) : filteredProperties.length > 0 ? (
            <div className="property-grid">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <Box className="empty-properties">
              <Typography variant="h5">No properties found</Typography>

              <Typography color="text.secondary">
                {properties.length === 0
                  ? "There are currently no available properties listed."
                  : "No listings match your current search or filters."}
              </Typography>

              {hasActiveFilters ? (
                <Button onClick={resetFilters} variant="contained" sx={{ mt: 1 }}>
                  Clear Filters
                </Button>
              ) : (
                <Button
                  onClick={handleRetry}
                  variant="contained"
                  sx={{ mt: 1 }}
                >
                  Refresh Listings
                </Button>
              )}
            </Box>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
