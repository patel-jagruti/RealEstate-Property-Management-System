
const nodemailer = require("nodemailer");

const EMAIL_REQUEST_TIMEOUT_MS = 10000;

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

/**
 * Formats subject, plain-text, and HTML content for a booking confirmation email.
 */
const buildBookingEmailContent = ({ booking, property }) => {
  const visitDate = new Date(booking.visitDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const customerName = escapeHtml(booking.fullName);
  const propertyTitle = escapeHtml(property.title);
  const propertyLocation = escapeHtml(property.location);
  const bookingId = escapeHtml(booking.id);
  const visitTime = escapeHtml(booking.visitTime);
  const status = escapeHtml(booking.status);

  return {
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
  };
};

/**
 * Sends a transactional email over HTTPS via Brevo or Resend so free-tier hosts
 * that block outbound SMTP ports (25/465/587) can still deliver confirmations.
 */
const sendViaHttpsProvider = async ({ url, headers, payload, providerName }) => {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(EMAIL_REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `${providerName} API error (${response.status}): ${errorBody || response.statusText}`
    );
  }

  return response.json().catch(() => ({}));
};

const sendViaSmtp = async ({ to, subject, text, html }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    requireTLS: Number(process.env.EMAIL_PORT) !== 465,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter.sendMail({
    from: {
      name: "EstateHub",
      address: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    },
    to,
    subject,
    text,
    html,
  });
};

const sendBookingConfirmationEmail = async ({ booking, property }) => {
  const { subject, text, html } = buildBookingEmailContent({
    booking,
    property,
  });

  if (process.env.BREVO_API_KEY) {
    const senderEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    if (!senderEmail) {
      throw new Error(
        "EMAIL_FROM or EMAIL_USER must be set when using BREVO_API_KEY"
      );
    }

    return sendViaHttpsProvider({
      providerName: "Brevo",
      url: "https://api.brevo.com/v3/smtp/email",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
      },
      payload: {
        sender: {
          name: "EstateHub",
          email: senderEmail,
        },
        to: [
          {
            email: booking.email,
            name: booking.fullName,
          },
        ],
        subject,
        textContent: text,
        htmlContent: html,
      },
    });
  }

  if (process.env.RESEND_API_KEY) {
    const from = process.env.EMAIL_FROM || "EstateHub <onboarding@resend.dev>";

    return sendViaHttpsProvider({
      providerName: "Resend",
      url: "https://api.resend.com/emails",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      payload: {
        from,
        to: [booking.email],
        subject,
        text,
        html,
      },
    });
  }

  return sendViaSmtp({
    to: booking.email,
    subject,
    text,
    html,
  });
};

module.exports = {
  sendBookingConfirmationEmail,
};
