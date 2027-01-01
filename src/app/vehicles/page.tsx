import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicVehicleCategories } from "@/lib/public-data";
import { prisma } from "@/lib/prisma";
import { VehiclesShowcaseClient, type FleetUnit } from "@/components/vehicles/VehiclesShowcaseClient";

export const metadata: Metadata = {
  title: "Vehicles & Fleet — Hatchback, Sedan, SUV, Tempo Traveller & Tourist Buses",
  description:
    "Explore our clean AC fleet in Jaipur including Compact Hatchbacks, Executive Sedans, Premium SUVs, Tempo Travellers, Mini Tourist Buses (27–35S), and Luxury AC Coach Buses (45–52S).",
};

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const categories = await getPublicVehicleCategories();
  let fleetUnits: FleetUnit[] = [];
  try {
    fleetUnits = await prisma.vehicle.findMany({
      where: { isActive: true },
      orderBy: { registrationNo: "asc" },
      select: {
        id: true,
        registrationNo: true,
        model: true,
        brand: true,
        year: true,
        color: true,
        fuelType: true,
        seatingCapacity: true,
        categoryId: true,
        status: true,
      },
    });
  } catch {
    fleetUnits = [];
  }

  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            Clean & Maintained Fleet • Full Specs & Online Checkout
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Our Vehicles & Tourist Buses</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            From budget Hatchbacks & Executive Sedans to Innova SUVs, 17-seater Tempo Travellers, and 52-seater Volvo AC Coach Buses — view registered vehicle details, complete rate cards, and book online with UPI.
          </p>
        </div>
      </section>

      <section className="container-royal py-14">
        <VehiclesShowcaseClient categories={categories} fleetUnits={fleetUnits} />
      </section>
    </PublicShell>
  );
}
