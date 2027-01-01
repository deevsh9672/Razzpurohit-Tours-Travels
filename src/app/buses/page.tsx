import type { Metadata } from "next";
import { ServiceEnquiryPage } from "@/components/booking/ServiceEnquiryPage";

export const metadata: Metadata = {
  title: "Bus Booking Enquiry",
  description: "AC Sleeper, Volvo, and intercity bus enquiries with Razzpurohit Tours & Travels.",
};
export const dynamic = "force-dynamic";

export default function BusesPage() {
  return (
    <ServiceEnquiryPage
      kind="BUS"
      title="Bus Booking Enquiry"
      subtitle="Intercity AC Sleeper, Volvo multi-axle, and charter coach enquiries connecting Rajasthan and India."
      highlights={[
        "Ideal for solo travellers, students, and group pilgrimages.",
        "Clear boarding-point and schedule guidance before confirmation.",
        "Private Tempo Traveller alternative available for full family groups.",
      ]}
    />
  );
}
