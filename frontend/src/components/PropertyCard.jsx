import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";
import { Button, Chip } from "@mui/material";
import { Link } from "react-router-dom";
import {
  FALLBACK_PROPERTY_IMAGE,
  formatPrice,
  getListingLabel,
  getPropertyTypeLabel,
} from "../utils/formatters";

export default function PropertyCard({ property }) {
  const imageSrc = property.imageUrl || property.image || FALLBACK_PROPERTY_IMAGE;
  const statusLabel = property.listingType
    ? getListingLabel(property.listingType)
    : property.status || "Available";
  const priceLabel =
    typeof property.price === "number" || !String(property.price).includes("₹")
      ? formatPrice(property.price, property.listingType)
      : property.price;

  return (
    <article className="property-card">
      <div className="property-image">
        <img
          src={imageSrc}
          alt={`${property.title} in ${property.location}`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
          }}
        />

        <Chip
          label={statusLabel}
          className="property-status"
          size="small"
        />
      </div>

      <div className="property-info">
        <div className="property-meta-row">
          <p className="property-price">{priceLabel}</p>
          {property.propertyType && (
            <span className="property-type-badge">
              {getPropertyTypeLabel(property.propertyType)}
            </span>
          )}
        </div>

        <h3>{property.title}</h3>

        <p className="property-location">
          <LocationOnOutlinedIcon fontSize="small" aria-hidden="true" />
          <span>{property.location}</span>
        </p>

        <div className="property-features">
          <span>
            <BedOutlinedIcon aria-hidden="true" /> {property.bedrooms} Beds
          </span>

          <span>
            <BathtubOutlinedIcon aria-hidden="true" /> {property.bathrooms} Baths
          </span>

          <span>
            <SquareFootOutlinedIcon aria-hidden="true" /> {property.area} sqft
          </span>
        </div>

        <div className="property-card-actions">
          <Button
            variant="outlined"
            fullWidth
            className="property-button"
            component={Link}
            to={`/properties/${property.id}`}
          >
            View Details
          </Button>

          <Button
            variant="contained"
            fullWidth
            className="property-book-button"
            component={Link}
            to={`/booking/${property.id}`}
          >
            Book Visit
          </Button>
        </div>
      </div>
    </article>
  );
}
