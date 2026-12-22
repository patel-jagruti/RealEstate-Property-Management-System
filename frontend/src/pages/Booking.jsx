import { zodResolver } from "@hookform/resolvers/zod";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Paper,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";

import {
  fetchCsrfToken,
  fetchProperties,
  fetchPropertyById,
  submitBooking,
} from "../api/client";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import SEO from "../components/SEO";
import {
  FALLBACK_PROPERTY_IMAGE,
  formatPrice,
  getListingLabel,
  getTodayDateString,
} from "../utils/formatters";

const STEPS = [
  "Customer Information",
  "Booking Details",
  "Review & Confirm",
];

const VISIT_TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const customerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Name must contain at least 3 characters")
    .max(80, "Name cannot exceed 80 characters"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254, "Email address is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  customerType: z.enum(["Buyer", "Tenant"], {
    error: "Please select customer type",
  }),
});

const bookingSchema = z.object({
  visitDate: z
    .string()
    .min(1, "Please select a visit date")
    .refine((date) => date >= getTodayDateString(), {
      message: "Visit date cannot be in the past",
    }),
  visitTime: z.enum(VISIT_TIME_SLOTS, {
    error: "Please select a visit time slot",
  }),
  enquiryType: z.enum(["Buying", "Renting"], {
    error: "Please select enquiry type",
  }),
  visitors: z.enum(["1", "2", "3", "4", "5"], {
    error: "Please select number of visitors",
  }),
  message: z
    .string()
    .max(500, "Message cannot exceed 500 characters")
    .optional(),
});

function generateIdempotencyKey() {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;
}

export default function Booking() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState(id || "");
  const [propertyLoading, setPropertyLoading] = useState(true);
  const [propertyError, setPropertyError] = useState("");
  const [propertyNotFound, setPropertyNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [activeStep, setActiveStep] = useState(0);
  const [customerData, setCustomerData] = useState(null);
  const [bookingData, setBookingData] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [bookingResult, setBookingResult] = useState(null);
  const [emailSent, setEmailSent] = useState(null);

  // Synchronous guards against double submission + stable idempotency key per attempt
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef(null);

  const customerForm = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      customerType: "",
    },
  });

  const bookingForm = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      visitDate: "",
      visitTime: "",
      enquiryType: "",
      visitors: "1",
      message: "",
    },
  });

  const syncListingDefaults = useCallback(
    (prop) => {
      if (!prop) return;
      const defaultCustomer = prop.listingType === "SALE" ? "Buyer" : "Tenant";
      const defaultEnquiry = prop.listingType === "SALE" ? "Buying" : "Renting";

      if (!customerForm.getValues("customerType")) {
        customerForm.setValue("customerType", defaultCustomer);
      }
      if (!bookingForm.getValues("enquiryType")) {
        bookingForm.setValue("enquiryType", defaultEnquiry);
      }
    },
    [customerForm, bookingForm]
  );

  const handleRetryProperty = () => {
    setPropertyLoading(true);
    setPropertyError("");
    setPropertyNotFound(false);
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    const load = id
      ? fetchPropertyById(id, controller.signal).then((data) => {
          setSelectedPropertyId(id);
          setProperty(data);
          syncListingDefaults(data);
        })
      : fetchProperties({}, controller.signal).then((list) => {
          setAvailableProperties(list);
          if (list.length > 0) {
            setSelectedPropertyId(list[0].id);
            setProperty(list[0]);
            syncListingDefaults(list[0]);
          }
        });

    load
      .catch((err) => {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
        if (err.response?.status === 404) {
          setPropertyNotFound(true);
          setPropertyError("This property is not available for booking.");
        } else {
          setPropertyError(
            err.response?.data?.message ||
              "Unable to load property details. Please try again."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setPropertyLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, reloadKey, syncListingDefaults]);

  const handlePropertySelection = (nextId) => {
    setSelectedPropertyId(nextId);
    const found = availableProperties.find((item) => item.id === nextId) || null;
    setProperty(found);
    if (found) {
      customerForm.setValue(
        "customerType",
        found.listingType === "SALE" ? "Buyer" : "Tenant"
      );
      bookingForm.setValue(
        "enquiryType",
        found.listingType === "SALE" ? "Buying" : "Renting"
      );
    }
  };

  const handleCustomerSubmit = (data) => {
    if (property) {
      const expectedCustomer =
        property.listingType === "SALE" ? "Buyer" : "Tenant";
      if (data.customerType !== expectedCustomer) {
        customerForm.setError("customerType", {
          type: "manual",
          message: `This property is listed ${getListingLabel(
            property.listingType
          )}. Please select ${expectedCustomer}.`,
        });
        return;
      }
    }

    setCustomerData(data);
    setSubmissionError("");
    setActiveStep(1);
  };

  const handleBookingSubmit = (data) => {
    if (property) {
      const expectedEnquiry =
        property.listingType === "SALE" ? "Buying" : "Renting";
      if (data.enquiryType !== expectedEnquiry) {
        bookingForm.setError("enquiryType", {
          type: "manual",
          message: `This property is listed ${getListingLabel(
            property.listingType
          )}. Please select ${expectedEnquiry}.`,
        });
        return;
      }
    }

    setBookingData(data);
    setSubmissionError("");
    setActiveStep(2);
  };

  const handleConfirmBooking = async () => {
    if (submittingRef.current) return;

    const targetPropertyId = property?.id || selectedPropertyId;
    if (!customerData || !bookingData || !targetPropertyId) {
      setSubmissionError("Booking information is incomplete.");
      return;
    }

    const expectedCustomer =
      bookingData.enquiryType === "Buying" ? "Buyer" : "Tenant";
    if (customerData.customerType !== expectedCustomer) {
      setSubmissionError(
        "Customer type and enquiry type do not match. Please review your selections."
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmissionError("");

    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = generateIdempotencyKey();
      }

      const csrfToken = await fetchCsrfToken();

      const payload = {
        fullName: customerData.fullName.trim(),
        email: customerData.email.trim(),
        phone: customerData.phone.trim(),
        customerType:
          customerData.customerType === "Buyer" ? "BUYER" : "TENANT",
        enquiryType:
          bookingData.enquiryType === "Buying" ? "BUYING" : "RENTING",
        visitDate: bookingData.visitDate,
        visitTime: bookingData.visitTime,
        visitors: Number(bookingData.visitors),
        message: bookingData.message?.trim() || "",
        propertyId: targetPropertyId,
      };

      const result = await submitBooking(payload, {
        csrfToken,
        idempotencyKey: idempotencyKeyRef.current,
      });

      setBookingResult(result.data);
      setEmailSent(result.emailSent);
      setActiveStep(3);
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      const detail =
        Array.isArray(serverErrors) && serverErrors.length > 0
          ? serverErrors.map((e) => e.message).join(" ")
          : null;

      setSubmissionError(
        detail ||
          error.response?.data?.message ||
          "Unable to submit your booking. Please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetFlow = () => {
    idempotencyKeyRef.current = null;
    setBookingResult(null);
    setEmailSent(null);
    setSubmissionError("");
    setCustomerData(null);
    setBookingData(null);
    customerForm.reset({
      fullName: "",
      email: "",
      phone: "",
      customerType: property
        ? property.listingType === "SALE"
          ? "Buyer"
          : "Tenant"
        : "",
    });
    bookingForm.reset({
      visitDate: "",
      visitTime: "",
      enquiryType: property
        ? property.listingType === "SALE"
          ? "Buying"
          : "Renting"
        : "",
      visitors: "1",
      message: "",
    });
    setActiveStep(0);
  };

  const {
    control: customerControl,
    register: registerCustomer,
    handleSubmit: handleCustomerForm,
    formState: { errors: customerErrors },
  } = customerForm;

  const {
    control: bookingControl,
    register: registerBooking,
    handleSubmit: handleBookingForm,
    formState: { errors: bookingErrors },
  } = bookingForm;

  const messageValue =
    useWatch({
      control: bookingControl,
      name: "message",
      defaultValue: "",
    }) || "";

  return (
    <>
      <SEO
        title={
          property
            ? `Book a Visit — ${property.title}`
            : "Book a Property Visit"
        }
        description="Complete our 3-step property visit booking and enquiry form with instant email confirmation."
        path={id ? `/booking/${id}` : "/booking"}
        noIndex
      />

      <Navbar />

      <main id="main-content" className="booking-page">
        <div className="booking-container">
          <div className="booking-heading">
            <p className="section-tag">ESTATEHUB BOOKING</p>
            <h1>Book Your Property Visit</h1>
            <p>
              Complete the 3 steps below to schedule your property visit and
              receive confirmation.
            </p>
          </div>

          {propertyLoading ? (
            <Paper className="booking-card" elevation={0}>
              <Box
                role="status"
                aria-label="Loading booking form"
                sx={{
                  py: 6,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <CircularProgress />
                <Typography color="text.secondary">
                  Loading property details...
                </Typography>
              </Box>
            </Paper>
          ) : propertyError || (!property && availableProperties.length === 0) ? (
            <Paper className="booking-card" elevation={0}>
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography variant="h5" gutterBottom>
                  {propertyNotFound
                    ? "Property Unavailable"
                    : "Unable to Load Property"}
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  {propertyError ||
                    "No available properties were found to book right now."}
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  {!propertyNotFound && (
                    <Button
                      variant="outlined"
                      onClick={handleRetryProperty}
                    >
                      Retry
                    </Button>
                  )}
                  <Button
                    component={Link}
                    to="/properties"
                    variant="contained"
                    sx={{ bgcolor: "#172b3a" }}
                  >
                    Browse Available Properties
                  </Button>
                </Box>
              </Box>
            </Paper>
          ) : (
            <Paper className="booking-card" elevation={0}>
              {property && (
                <Box className="booking-property-summary">
                  <img
                    src={property.imageUrl || FALLBACK_PROPERTY_IMAGE}
                    alt={property.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                        mb: 0.5,
                      }}
                    >
                      <Chip
                        label={getListingLabel(property.listingType)}
                        size="small"
                        sx={{ bgcolor: "#f2eadf", color: "#79572e", fontWeight: 700 }}
                      />
                      <Typography variant="body2" fontWeight={700} color="secondary">
                        {formatPrice(property.price, property.listingType)}
                      </Typography>
                    </Box>
                    <Typography variant="h6" noWrap>
                      {property.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <LocationOnOutlinedIcon fontSize="inherit" aria-hidden="true" />
                      {property.location}
                    </Typography>
                  </Box>
                </Box>
              )}

              {!id && availableProperties.length > 1 && activeStep === 0 && (
                <Box sx={{ mt: 3 }}>
                  <TextField
                    fullWidth
                    select
                    label="Select Property to Visit"
                    value={selectedPropertyId}
                    onChange={(e) => handlePropertySelection(e.target.value)}
                  >
                    {availableProperties.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.title} — {item.location} (
                        {getListingLabel(item.listingType)})
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              )}

              <Stepper
                activeStep={Math.min(activeStep, 2)}
                alternativeLabel
                sx={{ mt: 3 }}
                aria-label="Booking progress"
              >
                {STEPS.map((step) => (
                  <Step key={step}>
                    <StepLabel>{step}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {activeStep === 0 && (
                <Box sx={{ mt: 3 }}>
                  <div className="booking-form-heading">
                    <h2>Step 1: Customer Information</h2>
                    <p>
                      Provide your contact details so our property team can
                      confirm your visit.
                    </p>
                  </div>

                  <Box
                    component="form"
                    onSubmit={handleCustomerForm(handleCustomerSubmit)}
                    noValidate
                  >
                    <div className="booking-fields">
                      <TextField
                        fullWidth
                        required
                        label="Full Name"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        {...registerCustomer("fullName")}
                        error={!!customerErrors.fullName}
                        helperText={customerErrors.fullName?.message}
                      />

                      <TextField
                        fullWidth
                        required
                        label="Email Address"
                        type="email"
                        placeholder="example@email.com"
                        autoComplete="email"
                        {...registerCustomer("email")}
                        error={!!customerErrors.email}
                        helperText={customerErrors.email?.message}
                      />

                      <TextField
                        fullWidth
                        required
                        label="Mobile Number"
                        type="tel"
                        placeholder="10-digit Indian mobile number"
                        autoComplete="tel"
                        inputProps={{ maxLength: 10, inputMode: "numeric" }}
                        {...registerCustomer("phone")}
                        error={!!customerErrors.phone}
                        helperText={customerErrors.phone?.message}
                      />

                      <Controller
                        name="customerType"
                        control={customerControl}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            required
                            select
                            label="I am interested as"
                            error={!!customerErrors.customerType}
                            helperText={
                              customerErrors.customerType?.message ||
                              (property
                                ? `Aligned with ${getListingLabel(
                                    property.listingType
                                  )} listing`
                                : "")
                            }
                          >
                            <MenuItem value="Buyer">Buyer</MenuItem>
                            <MenuItem value="Tenant">Tenant</MenuItem>
                          </TextField>
                        )}
                      />
                    </div>

                    <div className="booking-actions">
                      <Button
                        component={Link}
                        to={property ? `/properties/${property.id}` : "/properties"}
                        variant="outlined"
                      >
                        Back
                      </Button>

                      <Button type="submit" variant="contained">
                        Continue to Booking Details
                      </Button>
                    </div>
                  </Box>
                </Box>
              )}

              {activeStep === 1 && (
                <Box sx={{ mt: 3 }}>
                  <div className="booking-form-heading">
                    <h2>Step 2: Booking Details</h2>
                    <p>
                      Select your preferred date, time slot, and visitor count.
                    </p>
                  </div>

                  {customerData && (
                    <Alert severity="info" sx={{ mb: 3 }}>
                      Booking for <strong>{customerData.fullName}</strong> (
                      {customerData.email})
                    </Alert>
                  )}

                  <Box
                    component="form"
                    onSubmit={handleBookingForm(handleBookingSubmit)}
                    noValidate
                  >
                    <div className="booking-fields">
                      <TextField
                        fullWidth
                        required
                        type="date"
                        label="Preferred Visit Date"
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: getTodayDateString() }}
                        {...registerBooking("visitDate")}
                        error={!!bookingErrors.visitDate}
                        helperText={bookingErrors.visitDate?.message}
                      />

                      <Controller
                        name="visitTime"
                        control={bookingControl}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            required
                            select
                            label="Preferred Visit Time"
                            error={!!bookingErrors.visitTime}
                            helperText={bookingErrors.visitTime?.message}
                          >
                            {VISIT_TIME_SLOTS.map((slot) => (
                              <MenuItem key={slot} value={slot}>
                                {slot}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />

                      <Controller
                        name="enquiryType"
                        control={bookingControl}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            required
                            select
                            label="Enquiry Type"
                            error={!!bookingErrors.enquiryType}
                            helperText={bookingErrors.enquiryType?.message}
                          >
                            <MenuItem value="Buying">Buying a Property</MenuItem>
                            <MenuItem value="Renting">Renting a Property</MenuItem>
                          </TextField>
                        )}
                      />

                      <Controller
                        name="visitors"
                        control={bookingControl}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            required
                            select
                            label="Number of Visitors"
                            error={!!bookingErrors.visitors}
                            helperText={bookingErrors.visitors?.message}
                          >
                            <MenuItem value="1">1 Person</MenuItem>
                            <MenuItem value="2">2 People</MenuItem>
                            <MenuItem value="3">3 People</MenuItem>
                            <MenuItem value="4">4 People</MenuItem>
                            <MenuItem value="5">5 People</MenuItem>
                          </TextField>
                        )}
                      />

                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        label="Additional Message (Optional)"
                        placeholder="Any special requirements or questions?"
                        {...registerBooking("message")}
                        error={!!bookingErrors.message}
                        helperText={
                          bookingErrors.message?.message ||
                          `${messageValue.length}/500 characters`
                        }
                        sx={{ gridColumn: "1 / -1" }}
                      />
                    </div>

                    <div className="booking-actions">
                      <Button
                        variant="outlined"
                        onClick={() => setActiveStep(0)}
                      >
                        Back
                      </Button>

                      <Button type="submit" variant="contained">
                        Review &amp; Confirm
                      </Button>
                    </div>
                  </Box>
                </Box>
              )}

              {activeStep === 2 && (
                <Box sx={{ mt: 3 }}>
                  <div className="booking-form-heading">
                    <h2>Step 3: Review &amp; Confirm</h2>
                    <p>
                      Verify your information below before submitting your
                      visit booking.
                    </p>
                  </div>

                  {submissionError && (
                    <Alert severity="error" role="alert" sx={{ mb: 3 }}>
                      {submissionError}
                    </Alert>
                  )}

                  <Box className="booking-review-grid">
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary">
                        Customer Details
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Typography>
                        <strong>Name:</strong> {customerData?.fullName}
                      </Typography>
                      <Typography>
                        <strong>Email:</strong> {customerData?.email}
                      </Typography>
                      <Typography>
                        <strong>Phone:</strong> {customerData?.phone}
                      </Typography>
                      <Typography>
                        <strong>Customer Type:</strong>{" "}
                        {customerData?.customerType}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" color="text.secondary">
                        Visit Details
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Typography>
                        <strong>Visit Date:</strong> {bookingData?.visitDate}
                      </Typography>
                      <Typography>
                        <strong>Visit Time:</strong> {bookingData?.visitTime}
                      </Typography>
                      <Typography>
                        <strong>Enquiry Type:</strong>{" "}
                        {bookingData?.enquiryType}
                      </Typography>
                      <Typography>
                        <strong>Visitors:</strong> {bookingData?.visitors}
                      </Typography>
                      <Typography color="text.secondary">
                        <strong>Message:</strong>{" "}
                        {bookingData?.message?.trim() || "None"}
                      </Typography>
                    </Box>
                  </Box>

                  <div className="booking-actions">
                    <Button
                      variant="outlined"
                      disabled={isSubmitting}
                      onClick={() => setActiveStep(1)}
                    >
                      Back to Booking Details
                    </Button>

                    <Button
                      variant="contained"
                      disabled={isSubmitting}
                      onClick={handleConfirmBooking}
                      startIcon={
                        isSubmitting ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : null
                      }
                    >
                      {isSubmitting
                        ? "Submitting Booking..."
                        : "Confirm & Submit Booking"}
                    </Button>
                  </div>
                </Box>
              )}

              {activeStep === 3 && bookingResult && (
                <Box className="booking-success" role="status" aria-live="polite">
                  <Alert severity="success" sx={{ width: "100%" }}>
                    Your property visit booking has been submitted!
                  </Alert>

                  {emailSent === true && (
                    <Alert severity="info" sx={{ width: "100%" }}>
                      A confirmation email has been sent to{" "}
                      <strong>{customerData?.email}</strong>.
                    </Alert>
                  )}

                  {emailSent === false && (
                    <Alert severity="warning" sx={{ width: "100%" }}>
                      Your booking was saved, but the confirmation email could
                      not be delivered right now. Please keep your booking
                      reference ID below.
                    </Alert>
                  )}

                  {emailSent === null && (
                    <Alert severity="info" sx={{ width: "100%" }}>
                      This booking request was already recorded. Your existing
                      booking details are shown below.
                    </Alert>
                  )}

                  <Typography variant="h5" sx={{ mt: 1 }}>
                    Thank you, {customerData?.fullName}!
                  </Typography>

                  <Box>
                    <Typography color="text.secondary">
                      Booking Reference ID
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {bookingResult.id}
                    </Typography>
                  </Box>

                  <Typography>
                    <strong>Status:</strong> {bookingResult.status}
                  </Typography>

                  <Typography>
                    <strong>Visit Date:</strong> {bookingData?.visitDate} at{" "}
                    {bookingData?.visitTime}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      flexWrap: "wrap",
                      mt: 1,
                    }}
                  >
                    <Button
                      component={Link}
                      to="/properties"
                      variant="contained"
                    >
                      Browse More Properties
                    </Button>

                    <Button
                      variant="outlined"
                      onClick={handleResetFlow}
                      sx={{
                        background: "transparent !important",
                        color: "#172b3a",
                        borderColor: "#172b3a",
                      }}
                    >
                      Book Another Visit
                    </Button>
                  </Box>
                </Box>
              )}
            </Paper>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
