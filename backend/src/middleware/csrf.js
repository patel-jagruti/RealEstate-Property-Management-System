
const crypto = require("crypto");

const COOKIE_NAME = "csrf-token";

const secret = process.env.CSRF_SECRET;

if (!secret || secret.length < 32) {
  throw new Error("CSRF_SECRET must contain at least 32 characters");
}

const createSignature = (token) =>
  crypto
    .createHmac("sha256", secret)
    .update(token)
    .digest("hex");

const issueCsrfToken = (req, res) => {
  const token = crypto.randomBytes(32).toString("hex");
  const signature = createSignature(token);

  const isProduction = process.env.NODE_ENV === "production";

  res.cookie(COOKIE_NAME, `${token}.${signature}`, {
    httpOnly: true,
    secure: isProduction,
    sameSite: process.env.COOKIE_SAME_SITE || (isProduction ? "none" : "lax"),
    path: "/",
    maxAge: 60 * 60 * 1000,
  });

  res.status(200).json({
    success: true,
    csrfToken: token,
  });
};

const verifyCsrfToken = (req, res, next) => {
  const cookieValue = req.cookies[COOKIE_NAME];
  const headerToken = req.get("X-CSRF-Token");

  if (!cookieValue || !headerToken) {
    return res.status(403).json({
      success: false,
      message: "CSRF token missing",
    });
  }

  const separator = cookieValue.lastIndexOf(".");

  if (separator === -1) {
    return res.status(403).json({
      success: false,
      message: "Invalid CSRF cookie",
    });
  }

  const cookieToken = cookieValue.slice(0, separator);
  const cookieSignature = cookieValue.slice(separator + 1);

  const expectedSignature = createSignature(cookieToken);

  const validToken =
    cookieToken.length === headerToken.length &&
    crypto.timingSafeEqual(
      Buffer.from(cookieToken),
      Buffer.from(headerToken)
    );

  const validSignature =
    cookieSignature.length === expectedSignature.length &&
    crypto.timingSafeEqual(
      Buffer.from(cookieSignature),
      Buffer.from(expectedSignature)
    );

  if (!validToken || !validSignature) {
    return res.status(403).json({
      success: false,
      message: "Invalid CSRF token",
    });
  }

  next();
};

module.exports = {
  issueCsrfToken,
  verifyCsrfToken,
};
