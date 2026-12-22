
require("dotenv").config();

const prisma = require("./src/config/db");

async function main() {
  const property = await prisma.property.create({
    data: {
      title: "Modern Luxury Apartment",
      description:
        "Spacious 3 BHK apartment in Satellite, Ahmedabad.",
      price: 8500000,
      location: "Satellite, Ahmedabad",
      address: "Satellite, Ahmedabad, Gujarat",
      bedrooms: 3,
      bathrooms: 2,
      area: 1450,
      propertyType: "APARTMENT",
      listingType: "SALE",
      status: "AVAILABLE",
      imageUrl:
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
    },
  });

  console.log("Property inserted successfully:");
  console.log(property);
}

main()
  .catch((error) => {
    console.error("Error inserting property:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
