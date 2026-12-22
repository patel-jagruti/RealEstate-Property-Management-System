
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import PropertyCard from "../components/PropertyCard";

const properties = [
  {
    id: 1,
    title: "Modern Luxury Apartment",
    price: "₹85 Lac",
    location: "Satellite, Ahmedabad",
    bedrooms: 3,
    bathrooms: 2,
    area: 1450,
    status: "For Sale",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
  {
    id: 2,
    title: "Beautiful Family Villa",
    price: "₹45,000 / month",
    location: "Bopal, Ahmedabad",
    bedrooms: 4,
    bathrooms: 3,
    area: 2200,
    status: "For Rent",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  },
  {
    id: 3,
    title: "Premium Modern Residence",
    price: "₹1.25 Cr",
    location: "Prahlad Nagar, Ahmedabad",
    bedrooms: 3,
    bathrooms: 3,
    area: 1800,
    status: "For Sale",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <section className="properties-section" id="properties">
          <div className="section-heading">
            <p className="section-tag">EXPLORE PROPERTIES</p>
            <h2>Featured Properties</h2>
            <p>
              Explore our handpicked collection of beautiful
              properties for buying and renting.
            </p>
          </div>

          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
              />
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <p className="section-tag">ABOUT ESTATEHUB</p>
            <h2>Making Your Property Journey Easier</h2>
            <p>
              Whether you are buying your first home or looking
              for a rental property, we help you find the right
              property with a simple and transparent process.
            </p>
          </div>

          <div className="about-stats">
            <div>
              <h3>500+</h3>
              <p>Properties</p>
            </div>
            <div>
              <h3>300+</h3>
              <p>Happy Clients</p>
            </div>
            <div>
              <h3>5+</h3>
              <p>Years Experience</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
