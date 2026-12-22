
import SearchIcon from "@mui/icons-material/Search";
import { Box, Button, MenuItem, TextField } from "@mui/material";
import { useState } from "react";

export default function Hero() {
  const [type, setType] = useState("Buy");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Any Property");

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams({
      type,
      location,
      category,
    });

    window.location.hash = `properties?${params.toString()}`;
  };

  return (
    <section className="hero" id="home">
      <div className="hero-overlay">
        <div className="hero-content">
          <p className="hero-tag">FIND YOUR PERFECT PLACE</p>

          <h1>
            Discover a place
            <br />
            you'll <span>love to live.</span>
          </h1>

          <p className="hero-description">
            Find beautiful properties for buying and renting.
            Your dream property is just one step away.
          </p>

          <form className="search-box" onSubmit={handleSearch}>
            <div className="search-tabs">
              {["Buy", "Rent"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={type === item ? "active" : ""}
                  onClick={() => setType(item)}
                >
                  {item}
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
              />

              <TextField
                select
                label="Property Type"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                size="small"
                fullWidth
              >
                {["Any Property", "Apartment", "House", "Villa", "Office"].map(
                  (item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  )
                )}
              </TextField>

              <Button
                type="submit"
                variant="contained"
                startIcon={<SearchIcon />}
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
