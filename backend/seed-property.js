require("dotenv").config();

const prisma = require("./src/config/db");

const sampleProperties = [
  {
    title: "Modern Luxury Apartment",
    description:
      "Spacious 3 BHK apartment in Satellite, Ahmedabad with balcony views, modular kitchen, and reserved covered parking.",
    price: 8500000,
    location: "Satellite, Ahmedabad",
    address: "104 Emerald Heights, Satellite, Ahmedabad, Gujarat 380015",
    bedrooms: 3,
    bathrooms: 2,
    area: 1450,
    propertyType: "APARTMENT",
    listingType: "SALE",
    status: "AVAILABLE",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
  {
    title: "Beautiful Family Villa",
    description:
      "Gated 4 BHK independent villa in Bopal with landscaped garden, sunlit living room, and 24/7 security.",
    price: 45000,
    location: "Bopal, Ahmedabad",
    address: "22 Gulmohar Greens, South Bopal, Ahmedabad, Gujarat 380058",
    bedrooms: 4,
    bathrooms: 3,
    area: 2200,
    propertyType: "VILLA",
    listingType: "RENT",
    status: "AVAILABLE",
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  },
  {
    title: "Premium Modern Residence",
    description:
      "Ready-to-move 3 BHK resale residence in Prahlad Nagar featuring Italian marble flooring and clubhouse access.",
    price: 12500000,
    location: "Prahlad Nagar, Ahmedabad",
    address: "702 Skyview Residency, Prahlad Nagar, Ahmedabad, Gujarat 380015",
    bedrooms: 3,
    bathrooms: 3,
    area: 1800,
    propertyType: "HOUSE",
    listingType: "SALE",
    status: "AVAILABLE",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
  },
  {
    title: "Executive Commercial Suite",
    description:
      "Prime furnished commercial office space on SG Highway suitable for agencies, studios, and consulting teams.",
    price: 65000,
    location: "SG Highway, Ahmedabad",
    address: "508 Pinnacle Business Park, SG Highway, Ahmedabad, Gujarat 380054",
    bedrooms: 0,
    bathrooms: 2,
    area: 1650,
    propertyType: "COMMERCIAL",
    listingType: "RENT",
    status: "AVAILABLE",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
  },
];

async function main() {
  for (const item of sampleProperties) {
    const existing = await prisma.property.findFirst({
      where: { title: item.title },
    });

    if (existing) {
      console.log(`Skipped existing property: ${existing.title} (${existing.id})`);
      continue;
    }

    const created = await prisma.property.create({ data: item });
    console.log(`Inserted property: ${created.title} (${created.id})`);
  }
}

main()
  .catch((error) => {
    console.error("Error seeding properties:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
