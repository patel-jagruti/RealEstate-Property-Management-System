
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  requireTLS: true,
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const sendBookingConfirmationEmail = async ({ booking, property }) => {
  const visitDate = new Date(booking.visitDate).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  );

  const customerName = escapeHtml(booking.fullName);
  const propertyTitle = escapeHtml(property.title);
  const propertyLocation = escapeHtml(property.location);
  const bookingId = escapeHtml(booking.id);
  const visitTime = escapeHtml(booking.visitTime);
  const status = escapeHtml(booking.status);

  return transporter.sendMail({
    from: {
      name: "EstateHub",
      address: process.env.EMAIL_USER,
    },
    to: booking.email,
    subject: `EstateHub Booking Confirmation - ${booking.id}`,
    text: `
Hello ${booking.fullName},

Thank you for booking a property visit with EstateHub.

Your booking has been successfully submitted.

Booking Reference: ${booking.id}
Property: ${property.title}
Location: ${property.location}
Visit Date: ${visitDate}
Visit Time: ${booking.visitTime}
Booking Status: ${booking.status}

Our property team can contact you using the details you provided.

Thank you,
EstateHub Team
    `,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <h2 style="color: #2563eb;">EstateHub</h2>

        <h3>Booking Confirmation</h3>

        <p>Hello ${customerName},</p>

        <p>
          Thank you for booking a property visit with EstateHub.
          Your booking has been successfully submitted.
        </p>

        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
          <p><strong>Booking Reference:</strong> ${bookingId}</p>
          <p><strong>Property:</strong> ${propertyTitle}</p>
          <p><strong>Location:</strong> ${propertyLocation}</p>
          <p><strong>Visit Date:</strong> ${visitDate}</p>
          <p><strong>Visit Time:</strong> ${visitTime}</p>
          <p><strong>Status:</strong> ${status}</p>
        </div>

        <p>
          Our property team can contact you using the details you provided.
        </p>

        <p>Thank you,<br /><strong>EstateHub Team</strong></p>
      </div>
    `,
  });
};

module.exports = {
  sendBookingConfirmationEmail,
};
