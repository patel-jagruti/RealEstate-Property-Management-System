
import { Box, Typography } from "@mui/material";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <Box className="footer-content">
        <div>
          <Typography className="footer-logo">
            Estate<span>Hub.</span>
          </Typography>
          <p>
            Helping you discover the perfect place
            to call home.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <a href="#home">Home</a>
          <a href="#properties">Properties</a>
          <a href="#about">About Us</a>
        </div>

        <div>
          <h3>Contact Us</h3>
          <p>Email: info@estatehub.example</p>
          <p>Phone: +91 98765 43210</p>
          <p>India</p>
        </div>
      </Box>

      <div className="footer-bottom">
        © 2026 EstateHub. All rights reserved.
      </div>
    </footer>
  );
}
