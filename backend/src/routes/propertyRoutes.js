
const express = require("express");
const router = express.Router();

const {
  getAllProperties,
  getPropertyById,
} = require("../controllers/propertyController");

// Public read-only routes
router.get("/", getAllProperties);
router.get("/:id", getPropertyById);

// Property creation, updating and deletion are disabled.
// These operations must require admin authentication before being enabled.

module.exports = router;
