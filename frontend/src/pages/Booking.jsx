
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";

import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const steps = [
  "Customer Information",
  "Booking Details",
  "Confirmation",
];

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const customerSchema = z.object({
  fullName: z.string()
    .trim()
    .min(3, "Name must contain at least 3 characters")
    .max(80, "Name is too long"),

  email: z.string()
    .trim()
    .email("Enter a valid email address"),

  phone: z.string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),

  customerType: z.enum(["Buyer", "Tenant"], {
    error: "Please select customer type",
  }),
});

const bookingSchema = z.object({
  visitDate: z.string()
    .min(1, "Please select a visit date")
    .refine((date) => date >= getToday(), {
      message: "Visit date cannot be in the past",
    }),

  visitTime: z.enum([
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
  ], {
    error: "Please select a visit time",
  }),

  enquiryType: z.enum(["Buying", "Renting"], {
    error: "Please select enquiry type",
  }),

  visitors: z.string()
    .min(1, "Please select number of visitors"),

  message: z.string()
    .max(500, "Message cannot exceed 500 characters")
    .optional(),
});

export default function Booking() {
  const { id } = useParams();

  const [activeStep, setActiveStep] = useState(0);
  const [customerData, setCustomerData] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [stepTwoSaved, setStepTwoSaved] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [bookingResult, setBookingResult] = useState(null);

  // Keep the same key when retrying the same booking submission.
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

  const handleCustomerSubmit = (data) => {
    setCustomerData(data);
    setActiveStep(1);
    setSubmissionError("");
  };

  const handleBookingSubmit = (data) => {
    setBookingData(data);
    setStepTwoSaved(true);
    setSubmissionError("");
  };

  const handleConfirmBooking = async () => {
    if (!customerData || !bookingData || !id) {
      setSubmissionError("Booking information is incomplete.");
      return;
    }

    // Check that customer and enquiry types match.
    const expectedCustomer =
      bookingData.enquiryType === "Buying" ? "Buyer" : "Tenant";

    if (customerData.customerType !== expectedCustomer) {
      setSubmissionError(
        "Customer type and enquiry type do not match. Please go back and correct them."
      );
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");

    try {
      // Generate one unique key for this booking attempt.
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = window.crypto.randomUUID();
      }

      // Get a fresh CSRF token. The cookie is stored by the browser.
      const csrfResponse = await axios.get(
        `${API_URL}/csrf-token`,
        { withCredentials: true }
      );

      const csrfToken = csrfResponse.data.csrfToken;

      // Convert frontend form values into backend enum values.
      const payload = {
        fullName: customerData.fullName.trim(),
        email: customerData.email.trim(),
        phone: customerData.phone,
        customerType:
          customerData.customerType === "Buyer" ? "BUYER" : "TENANT",
        enquiryType:
          bookingData.enquiryType === "Buying" ? "BUYING" : "RENTING",
        visitDate: bookingData.visitDate,
        visitTime: bookingData.visitTime,
        visitors: Number(bookingData.visitors),
        message: bookingData.message || "",
        propertyId: id,
      };

      const response = await axios.post(
        `${API_URL}/bookings`,
        payload,
        {
          withCredentials: true,
          headers: {
            "X-CSRF-Token": csrfToken,
            "Idempotency-Key": idempotencyKeyRef.current,
          },
        }
      );

      setBookingResult(response.data.data);
      setActiveStep(3);
    } catch (error) {
      console.error("Booking submission error:", error);

      setSubmissionError(
        error.response?.data?.message ||
        "Unable to submit your booking. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const {
    register: registerCustomer,
    handleSubmit: handleCustomerForm,
    formState: { errors: customerErrors },
  } = customerForm;

  const {
    register: registerBooking,
    handleSubmit: handleBookingForm,
    formState: { errors: bookingErrors },
  } = bookingForm;

  return (
    <>
      <Navbar />

      <main className="booking-page">
        <div className="booking-container">

          <div className="booking-heading">
            <p className="section-tag">ESTATEHUB BOOKING</p>
            <h1>Book Your Property Visit</h1>
            <p>
              Complete the following steps to arrange your property visit.
            </p>
          </div>

          <Paper className="booking-card" elevation={0}>

            <Stepper activeStep={Math.min(activeStep, 2)} alternativeLabel>
              {steps.map((step) => (
                <Step key={step}>
                  <StepLabel>{step}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {activeStep === 0 && (
              <>
                <div className="booking-form-heading">
                  <h2>Step 1: Customer Information</h2>
                  <p>
                    Please provide your contact information so our property
                    team can reach you.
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
                      label="Full Name"
                      placeholder="Enter your full name"
                      {...registerCustomer("fullName")}
                      error={!!customerErrors.fullName}
                      helperText={customerErrors.fullName?.message}
                    />

                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      placeholder="example@email.com"
                      {...registerCustomer("email")}
                      error={!!customerErrors.email}
                      helperText={customerErrors.email?.message}
                    />

                    <TextField
                      fullWidth
                      label="Mobile Number"
                      placeholder="10-digit mobile number"
                      inputProps={{ maxLength: 10 }}
                      {...registerCustomer("phone")}
                      error={!!customerErrors.phone}
                      helperText={customerErrors.phone?.message}
                    />

                    <TextField
                      fullWidth
                      select
                      label="I am interested as"
                      defaultValue=""
                      {...registerCustomer("customerType")}
                      error={!!customerErrors.customerType}
                      helperText={customerErrors.customerType?.message}
                    >
                      <MenuItem value="Buyer">Buyer</MenuItem>
                      <MenuItem value="Tenant">Tenant</MenuItem>
                    </TextField>

                  </div>

                  <div className="booking-actions">
                    <Button
                      component={Link}
                      to={`/properties/${id}`}
                      variant="outlined"
                    >
                      Back
                    </Button>

                    <Button type="submit" variant="contained">
                      Continue to Booking Details
                    </Button>
                  </div>
                </Box>
              </>
            )}

            {activeStep === 1 && (
              <>
                <div className="booking-form-heading">
                  <h2>Step 2: Booking Details</h2>
                  <p>
                    Select your preferred date and time for visiting the property.
                  </p>
                </div>

                {customerData && (
                  <Alert severity="success" sx={{ mb: 3 }}>
                    Customer information saved for {customerData.fullName}.
                  </Alert>
                )}

                {!stepTwoSaved ? (
                  <Box
                    component="form"
                    onSubmit={handleBookingForm(handleBookingSubmit)}
                    noValidate
                  >
                    <div className="booking-fields">

                      <TextField
                        fullWidth
                        type="date"
                        label="Preferred Visit Date"
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: getToday() }}
                        {...registerBooking("visitDate")}
                        error={!!bookingErrors.visitDate}
                        helperText={bookingErrors.visitDate?.message}
                      />

                      <TextField
                        fullWidth
                        select
                        label="Preferred Visit Time"
                        defaultValue=""
                        {...registerBooking("visitTime")}
                        error={!!bookingErrors.visitTime}
                        helperText={bookingErrors.visitTime?.message}
                      >
                        <MenuItem value="09:00 AM">09:00 AM</MenuItem>
                        <MenuItem value="10:00 AM">10:00 AM</MenuItem>
                        <MenuItem value="11:00 AM">11:00 AM</MenuItem>
                        <MenuItem value="12:00 PM">12:00 PM</MenuItem>
                        <MenuItem value="02:00 PM">02:00 PM</MenuItem>
                        <MenuItem value="03:00 PM">03:00 PM</MenuItem>
                        <MenuItem value="04:00 PM">04:00 PM</MenuItem>
                        <MenuItem value="05:00 PM">05:00 PM</MenuItem>
                      </TextField>

                      <TextField
                        fullWidth
                        select
                        label="Enquiry Type"
                        defaultValue=""
                        {...registerBooking("enquiryType")}
                        error={!!bookingErrors.enquiryType}
                        helperText={bookingErrors.enquiryType?.message}
                      >
                        <MenuItem value="Buying">Buying a Property</MenuItem>
                        <MenuItem value="Renting">Renting a Property</MenuItem>
                      </TextField>

                      <TextField
                        fullWidth
                        select
                        label="Number of Visitors"
                        defaultValue="1"
                        {...registerBooking("visitors")}
                        error={!!bookingErrors.visitors}
                        helperText={bookingErrors.visitors?.message}
                      >
                        <MenuItem value="1">1 Person</MenuItem>
                        <MenuItem value="2">2 People</MenuItem>
                        <MenuItem value="3">3 People</MenuItem>
                        <MenuItem value="4">4 People</MenuItem>
                        <MenuItem value="5">5 People</MenuItem>
                      </TextField>

                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        label="Additional Message (Optional)"
                        placeholder="Any special requirements?"
                        {...registerBooking("message")}
                        error={!!bookingErrors.message}
                        helperText={bookingErrors.message?.message}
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
                        Save Booking Details
                      </Button>
                    </div>
                  </Box>
                ) : (
                  <Box className="booking-success">
                    <Alert severity="success">
                      Booking details saved successfully!
                    </Alert>

                    <Typography variant="h6">
                      Your preferred visit is {bookingData.visitDate}.
                    </Typography>

                    <Typography color="text.secondary">
                      Time: {bookingData.visitTime}
                    </Typography>

                    <Typography color="text.secondary">
                      Enquiry: {bookingData.enquiryType}
                    </Typography>

                    <Button
                      variant="outlined"
                      onClick={() => setStepTwoSaved(false)}
                    >
                      Edit Booking Details
                    </Button>

                    <Button
                      variant="contained"
                      onClick={() => {
                        setSubmissionError("");
                        setActiveStep(2);
                      }}
                    >
                      Continue to Confirmation
                    </Button>
                  </Box>
                )}
              </>
            )}

            {activeStep === 2 && (
              <Box className="booking-success">
                <div className="booking-form-heading">
                  <h2>Step 3: Confirm Your Booking</h2>
                  <p>Please review your information before submitting.</p>
                </div>

                {submissionError && (
                  <Alert severity="error" sx={{ mb: 3 }}>
                    {submissionError}
                  </Alert>
                )}

                <Typography variant="h6">
                  Customer: {customerData?.fullName}
                </Typography>

                <Typography>
                  Email: {customerData?.email}
                </Typography>

                <Typography>
                  Phone: {customerData?.phone}
                </Typography>

                <Typography>
                  Customer Type: {customerData?.customerType}
                </Typography>

                <Typography>
                  Visit Date: {bookingData?.visitDate}
                </Typography>

                <Typography>
                  Visit Time: {bookingData?.visitTime}
                </Typography>

                <Typography>
                  Enquiry Type: {bookingData?.enquiryType}
                </Typography>

                <Typography>
                  Number of Visitors: {bookingData?.visitors}
                </Typography>

                <Typography color="text.secondary">
                  Message: {bookingData?.message || "None"}
                </Typography>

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
                  >
                    {isSubmitting ? "Submitting..." : "Confirm & Submit Booking"}
                  </Button>
                </div>
              </Box>
            )}

            {activeStep === 3 && bookingResult && (
              <Box className="booking-success">
                <Alert severity="success">
                  Your property visit booking has been submitted successfully!
                </Alert>

                <Typography variant="h5" sx={{ mt: 2 }}>
                  Thank you, {customerData?.fullName}!
                </Typography>

                <Typography>
                  Your booking reference:
                </Typography>

                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  {bookingResult.id}
                </Typography>

                <Typography>
                  Booking Status: {bookingResult.status}
                </Typography>

                <Typography>
                  Visit Date: {bookingData?.visitDate}
                </Typography>

                <Typography>
                  Visit Time: {bookingData?.visitTime}
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  Your booking information has been saved. Our property team
                  can contact you using the details provided.
                </Typography>

                <Button
                  component={Link}
                  to="/properties"
                  variant="contained"
                  sx={{ mt: 2 }}
                >
                  Browse More Properties
                </Button>
              </Box>
            )}

          </Paper>
        </div>
      </main>

      <Footer />
    </>
  );
}
