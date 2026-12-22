import SearchIcon from "@mui/icons-material/Search";
import { Box, Button, MenuItem, TextField } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PROPERTY_CATEGORIES = [
  { value: "All", label: "Any Property" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "HOUSE", label: "House" },
  { value: "VILLA", label: "Villa" },
  { value: "PLOT", label: "Plot" },
  { value: "COMMERCIAL", label: "Commercial" },
];

export default function Hero() {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState("SALE");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("All");

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();
    if (listingType) {
      params.set("listingType", listingType);
    }
    if (location.trim()) {
      params.set("location", location.trim());
    }
    if (propertyType && propertyType !== "All") {
      params.set("propertyType", propertyType);
    }

    navigate(`/properties?${params.toString()}`);
  };

  return (
    <section className="hero" id="home" aria-labelledby="hero-heading">
      <div className="hero-overlay">
        <div className="hero-content">
          <p className="hero-tag">FIND YOUR PERFECT PLACE</p>

          <h1 id="hero-heading">
            Discover a place
            <br />
            you&apos;ll <span>love to live.</span>
          </h1>

          <p className="hero-description">
            Explore verified properties for buying and renting. Schedule an
            online visit in three simple steps.
          </p>

          <form
            className="search-box"
            onSubmit={handleSearch}
            role="search"
            aria-label="Search properties"
          >
            <div className="search-tabs" role="group" aria-label="Listing type">
              {[
                { value: "SALE", label: "Buy" },
                { value: "RENT", label: "Rent" },
              ].map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={listingType === item.value ? "active" : ""}
                  aria-pressed={listingType === item.value}
                  onClick={() => setListingType(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <Box className="search-fields">
              <TextField
                label="Location"
                placeholder="Enter city or area"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                size="small"
                fullWidth
                inputProps={{ "aria-label": "Search by city or area" }}
              />

              <TextField
                select
                label="Property Type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                size="small"
                fullWidth
              >
                {PROPERTY_CATEGORIES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                type="submit"
                variant="contained"
                startIcon={<SearchIcon aria-hidden="true" />}
                className="search-button"
              >
                Search
              </Button>
            </Box>
          </form>
        </div>
      </div>
    </section>
  );
}
