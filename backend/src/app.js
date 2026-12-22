
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");

const prisma = require("./config/db");

const propertyRoutes = require("./routes/propertyRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const {
  issueCsrfToken,
} = require("./middleware/csrf");

const app = express();

// Trust first proxy (required for rate-limit & secure cookies behind Render/Railway/Nginx)
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "X-CSRF-Token", "Idempotency-Key"],
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "10kb",
}));
app.use(cookieParser());

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// CSRF token endpoint
app.get("/api/csrf-token", issueCsrfToken);

// Property API
app.use("/api/properties", propertyRoutes);

// Booking API
app.use("/api/bookings", bookingRoutes);

const escapeXml = (value = "") =>
  String(value).replace(/[<>&'"]/g, (ch) => {
    const map = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };
    return map[ch];
  });

const serveSitemap = async (req, res, next) => {
  try {
    const siteBase = (allowedOrigins[0] || "http://localhost:5173").replace(
      /\/$/,
      ""
    );
    const properties = await prisma.property.findMany({
      where: { status: "AVAILABLE" },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });

    const staticUrls = [
      { loc: `${siteBase}/`, changefreq: "daily", priority: "1.0" },
      { loc: `${siteBase}/properties`, changefreq: "daily", priority: "0.9" },
    ];

    const propertyUrls = properties.map((p) => ({
      loc: `${siteBase}/properties/${p.id}`,
      lastmod: p.updatedAt.toISOString().slice(0, 10),
      changefreq: "weekly",
      priority: "0.8",
    }));

    const urls = [...staticUrls, ...propertyUrls]
      .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${
          u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""
        }
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

    res.header("Content-Type", "application/xml; charset=utf-8");
    res.status(200).send(xml);
  } catch (error) {
    next(error);
  }
};

// Dynamic XML sitemap (both /sitemap.xml and /api/sitemap.xml)
app.get("/sitemap.xml", serveSitemap);
app.get("/api/sitemap.xml", serveSitemap);

// Health check
app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "EstateHub API is running",
      database: "Connected",
    });
  } catch (error) {
    next(error);
  }
});

// Not found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

module.exports = app;
