import type { Metadata } from "next";
import { ServiceEnquiryPage } from "@/components/booking/ServiceEnquiryPage";

export const metadata: Metadata = {
  title: "Hotel Booking Enquiry",
  description: "Request clean hotels, heritage stays, and dharamshala/yatra accommodations via Razzpurohit Tours & Travels.",
};
export const dynamic = "force-dynamic";

export default function HotelsPage() {
  return (
    <ServiceEnquiryPage
      kind="HOTEL"
      title="Hotel Booking Enquiry"
      subtitle="Clean budget stays, boutique hotels, and heritage properties across Jaipur, Rajasthan & All India."
      highlights={[
        "Verified family-friendly options matched to your preferred category.",
        "Convenient stays arranged for Khatu Shyam, Salasar, Pushkar & Char Dham.",
        "Combined cab + hotel package quotes tailored to your travel dates.",
      ]}
    />
  );
}
