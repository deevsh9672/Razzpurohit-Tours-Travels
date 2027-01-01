import type { Metadata } from "next";
import { ServiceEnquiryPage } from "@/components/booking/ServiceEnquiryPage";

export const metadata: Metadata = {
  title: "Flight Booking Enquiry",
  description: "Submit domestic or international flight enquiries to Razzpurohit Tours & Travels, Jaipur.",
};
export const dynamic = "force-dynamic";

export default function FlightsPage() {
  return (
    <ServiceEnquiryPage
      kind="FLIGHT"
      title="Flight Booking Enquiry"
      subtitle="Domestic and international flight assistance coordinated with airport pickup & drop in Jaipur."
      highlights={[
        "Flexible morning, evening, and multi-city itinerary enquiries.",
        "Seamless pairing with Jaipur International Airport (JAI) AC cab transfers.",
        "Transparent verified fare quotation shared on WhatsApp before ticketing.",
      ]}
    />
  );
}
