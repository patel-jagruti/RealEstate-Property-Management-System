
const { z } = require("zod");
const prisma = require("../config/db");

const {
  sendBookingConfirmationEmail,
} = require("../services/emailService");

const bookingSchema = z.object({
  fullName: z.string().trim().min(3).max(80),
  email: z.string().trim().email().max(254),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  customerType: z.enum(["BUYER", "TENANT"]),
  enquiryType: z.enum(["BUYING", "RENTING"]),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  visitTime: z.enum([
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
  ]),
  visitors: z.coerce.number().int().min(1).max(5),
  message: z.string().max(500).optional(),
  propertyId: z.string().min(1),
  idempotencyKey: z.string().uuid(),
});

const createBooking = async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse({
      ...req.body,
      idempotencyKey: req.get("Idempotency-Key"),
    });

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking information",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const data = parsed.data;

    // Prevent duplicate bookings.
    const existingBooking = await prisma.booking.findUnique({
      where: {
        idempotencyKey: data.idempotencyKey,
      },
    });

    if (existingBooking) {
      return res.status(200).json({
        success: true,
        message: "Booking was already submitted",
        emailSent: null,
        data: existingBooking,
      });
    }

    // Validate visit date.
    const date = new Date(`${data.visitDate}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== data.visitDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit date",
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (data.visitDate < today) {
      return res.status(400).json({
        success: false,
        message: "Visit date cannot be in the past",
      });
    }

    // Check property availability.
    const property = await prisma.property.findUnique({
      where: {
        id: data.propertyId,
      },
    });

    if (!property || property.status !== "AVAILABLE") {
      return res.status(404).json({
        success: false,
        message: "Property is not available",
      });
    }

    // Check customer and enquiry type.
    const expectedEnquiry =
      property.listingType === "SALE" ? "BUYING" : "RENTING";

    const expectedCustomer =
      property.listingType === "SALE" ? "BUYER" : "TENANT";

    if (
      data.enquiryType !== expectedEnquiry ||
      data.customerType !== expectedCustomer
    ) {
      return res.status(400).json({
        success: false,
        message: "Booking type does not match the property listing",
      });
    }

    // Save booking in PostgreSQL.
    const booking = await prisma.booking.create({
      data: {
        idempotencyKey: data.idempotencyKey,
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        customerType: data.customerType,
        enquiryType: data.enquiryType,
        visitDate: date,
        visitTime: data.visitTime,
        visitors: data.visitors,
        message: data.message || null,
        propertyId: data.propertyId,
      },
    });

    // Send confirmation email after successful database insertion.
    let emailSent = false;

    try {
      await sendBookingConfirmationEmail({
        booking,
        property,
      });

      emailSent = true;

      console.log(
        `Booking confirmation email sent to ${booking.email}`
      );
    } catch (emailError) {
      console.error(
        "Booking saved, but confirmation email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: "Booking submitted successfully",
      emailSent,
      data: booking,
    });

  } catch (error) {
    // Handle simultaneous duplicate requests.
    if (error.code === "P2002") {
      const existingBooking = await prisma.booking.findUnique({
        where: {
          idempotencyKey: req.get("Idempotency-Key"),
        },
      });

      if (existingBooking) {
        return res.status(200).json({
          success: true,
          message: "Booking was already submitted",
          emailSent: null,
          data: existingBooking,
        });
      }
    }

    next(error);
  }
};

module.exports = {
  createBooking,
};
