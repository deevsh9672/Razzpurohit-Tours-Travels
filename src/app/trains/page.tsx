import type { Metadata } from "next";
import { ServiceEnquiryPage } from "@/components/booking/ServiceEnquiryPage";

export const metadata: Metadata = {
  title: "Train Booking Enquiry",
  description: "Submit railway ticket enquiries across India with Razzpurohit Tours & Travels.",
};
export const dynamic = "force-dynamic";

export default function TrainsPage() {
  return (
    <ServiceEnquiryPage
      kind="TRAIN"
      title="Train Booking Enquiry"
      subtitle="Assistance for Sleeper, 3A, 2A, 1A, and Chair Car train travel across all Indian routes."
      highlights={[
        "Family, senior-citizen, and pilgrimage group rail planning.",
        "Optional station pickup & drop cab coordination in Jaipur.",
        "Personal confirmation desk available 24×7 on 9079053287.",
      ]}
    />
  );
}
