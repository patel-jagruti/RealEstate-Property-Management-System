import { Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <Box className="footer-content">
        <div>
          <Typography className="footer-logo">
            Estate<span>Hub.</span>
          </Typography>
          <p>
            Trusted residential and commercial property rentals and resales
            with transparent online visit scheduling.
          </p>
        </div>

        <nav aria-label="Footer quick links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/properties">All Properties</Link>
          <Link to="/properties?listingType=SALE">Properties for Sale</Link>
          <Link to="/properties?listingType=RENT">Properties for Rent</Link>
        </nav>

        <div>
          <h3>Contact Us</h3>
          <p>Email: info@estatehub.example</p>
          <p>Phone: +91 98765 43210</p>
          <p>Ahmedabad, Gujarat, India</p>
        </div>
      </Box>

      <div className="footer-bottom">
        © {new Date().getFullYear()} EstateHub. All rights reserved.
      </div>
    </footer>
  );
}
