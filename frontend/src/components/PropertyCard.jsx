
import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";

import { Button, Chip } from "@mui/material";
import { Link } from "react-router-dom";

export default function PropertyCard({ property }) {
  return (
    <article className="property-card">
      <div className="property-image">
        <img src={property.image} alt={property.title} />

        <Chip
          label={property.status}
          className="property-status"
          size="small"
        />
      </div>

      <div className="property-info">
        <p className="property-price">{property.price}</p>

        <h3>{property.title}</h3>

        <p className="property-location">
          <LocationOnOutlinedIcon fontSize="small" />
          {property.location}
        </p>

        <div className="property-features">
          <span>
            <BedOutlinedIcon /> {property.bedrooms} Beds
          </span>

          <span>
            <BathtubOutlinedIcon /> {property.bathrooms} Baths
          </span>

          <span>
            <SquareFootOutlinedIcon /> {property.area} sqft
          </span>
        </div>

        <Button
          variant="outlined"
          fullWidth
          className="property-button"
          component={Link}
          to={`/properties/${property.id}`}
        >
          View Details
        </Button>
      </div>
    </article>
  );
}
