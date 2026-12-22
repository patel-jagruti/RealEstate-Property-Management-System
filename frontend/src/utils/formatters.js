export const FALLBACK_PROPERTY_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200";

export function formatPrice(price, listingType) {
  const amount = Number(price);
  if (Number.isNaN(amount)) return "Price on request";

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
}

export function getListingLabel(listingType) {
  return listingType === "RENT" ? "For Rent" : "For Sale";
}

export function getPropertyTypeLabel(propertyType) {
  if (!propertyType) return "Property";
  return (
    propertyType.charAt(0).toUpperCase() + propertyType.slice(1).toLowerCase()
  );
}

export function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
