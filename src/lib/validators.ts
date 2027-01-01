import { z } from "zod";

const phoneRegex = /^[6-9]\d{9}$/;

export const normalizedPhoneSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, "").slice(-10))
  .refine((v) => phoneRegex.test(v), "Enter a valid 10-digit Indian mobile number");

export const createBookingSchema = z.object({
  serviceType: z.enum(["CAB", "FLIGHT", "TRAIN", "BUS", "HOTEL", "TOUR", "CUSTOM_TRIP"]),
  cabTripType: z.enum(["AIRPORT", "LOCAL", "ONE_WAY", "ROUND_TRIP", "ALL_INDIA"]).nullable().optional(),
  vehicleCategoryId: z.string().max(36).nullable().optional(),
  packageId: z.string().max(36).nullable().optional(),
  customerName: z.string().trim().min(2, "Name is required").max(120),
  customerPhone: normalizedPhoneSchema,
  customerEmail: z.string().trim().email("Enter a valid email").max(191).optional().or(z.literal("")),
  pickupLocation: z.string().trim().max(255).optional().or(z.literal("")),
  dropLocation: z.string().trim().max(255).optional().or(z.literal("")),
  pickupDate: z.string().optional().or(z.literal("")),
  pickupTime: z.string().max(20).optional().or(z.literal("")),
  returnDate: z.string().optional().or(z.literal("")),
  passengers: z.coerce.number().int().min(1).max(60).default(1),
  luggage: z.coerce.number().int().min(0).max(60).optional(),
  estimatedKm: z.coerce.number().min(0).max(15000).optional(),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  specialRequests: z.string().trim().max(1500).optional().or(z.literal("")),
  metadata: z.record(z.string(), z.unknown()).optional(),
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")),
});

export const trackBookingSchema = z.object({
  referenceId: z.string().trim().min(5).max(32),
  phone: normalizedPhoneSchema,
});

export const cancelRequestSchema = z.object({
  referenceId: z.string().trim().min(5).max(32),
  phone: normalizedPhoneSchema,
  reason: z.string().trim().min(5, "Please share a short reason").max(800),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Email or phone is required").max(191),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  phone: normalizedPhoneSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
  referralCode: z.string().trim().max(32).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const otpRequestSchema = z.object({
  email: z.string().trim().email().max(191),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email().max(191),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(191),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  bookingId: z.string().min(1).max(36),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please write at least 10 characters").max(1200),
});

export const fareEstimateInputSchema = z.object({
  vehicleCategoryId: z.string().min(1).max(36),
  cabTripType: z.enum(["AIRPORT", "LOCAL", "ONE_WAY", "ROUND_TRIP", "ALL_INDIA"]),
  distanceKm: z.coerce.number().min(0).max(15000).optional(),
  days: z.coerce.number().int().min(1).max(60).default(1),
  pickupTime: z.string().optional(),
  couponCode: z.string().optional(),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: normalizedPhoneSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  subject: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(5).max(1500),
  website: z.string().max(0).optional().or(z.literal("")),
});
