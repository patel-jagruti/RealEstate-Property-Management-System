import { useEffect } from "react";

const DEFAULT_TITLE = "EstateHub | Rental & Resale Properties";
const DEFAULT_DESCRIPTION =
  "Explore curated rental and resale properties. View full property details and submit a 3-step online visit booking with instant confirmation.";
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200";

function upsertMeta(attribute, key, content) {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

/**
 * Updates document title, SEO meta tags, Open Graph/Twitter cards,
 * canonical URL, and optional JSON-LD structured data per route.
 */
export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  image = DEFAULT_IMAGE,
  type = "website",
  noIndex = false,
  structuredData = null,
}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | EstateHub` : DEFAULT_TITLE;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const canonicalUrl = origin
      ? `${origin}${path || window.location.pathname}`
      : path;

    document.title = fullTitle;

    upsertMeta("name", "description", description);
    upsertMeta(
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow"
    );

    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:image", image);
    if (canonicalUrl) {
      upsertMeta("property", "og:url", canonicalUrl);
      upsertLink("canonical", canonicalUrl);
    }

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", image);

    const scriptId = "estatehub-structured-data";
    const existingScript = document.getElementById(scriptId);

    if (structuredData) {
      const script = existingScript || document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, path, image, type, noIndex, structuredData]);

  return null;
}
