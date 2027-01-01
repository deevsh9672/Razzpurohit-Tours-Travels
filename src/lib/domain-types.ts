export type UserRole = "OWNER" | "STAFF" | "CUSTOMER" | "DRIVER";
export type ServiceType = "CAB" | "FLIGHT" | "TRAIN" | "BUS" | "HOTEL" | "TOUR" | "CUSTOM_TRIP";
export type CabTripType = "AIRPORT" | "LOCAL" | "ONE_WAY" | "ROUND_TRIP" | "ALL_INDIA";
export type BookingStatus = "NEW" | "CONTACTED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "QUOTE_PENDING" | "UNPAID" | "PARTIAL" | "PAID" | "REFUNDED";
export type PackageCategory = "DHARMIK_YATRA" | "RAJASTHAN" | "ALL_INDIA";

export const NotificationChannel = {
  WHATSAPP: "WHATSAPP",
  EMAIL: "EMAIL",
  SYSTEM: "SYSTEM",
} as const;
export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel];

export const UserRoleConst = {
  OWNER: "OWNER",
  STAFF: "STAFF",
  CUSTOMER: "CUSTOMER",
  DRIVER: "DRIVER",
} as const;

export const PackageCategoryConst = {
  DHARMIK_YATRA: "DHARMIK_YATRA",
  RAJASTHAN: "RAJASTHAN",
  ALL_INDIA: "ALL_INDIA",
} as const;
