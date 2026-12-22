
const express = require("express");
const router = express.Router();

const { createBooking } = require("../controllers/bookingController");
const { verifyCsrfToken } = require("../middleware/csrf");

router.post("/", verifyCsrfToken, createBooking);

module.exports = router;
