/**
 * Adapter layer for future authorised travel inventory APIs (Flights, Trains, Buses, Hotels).
 * Currently runs in enquiry-based mode with zero invented fares or availability.
 * Plug in licensed GDS / IRCTC-authorized / bus / hotel partner APIs here later.
 */

export type TravelProviderKind = "FLIGHT" | "TRAIN" | "BUS" | "HOTEL";

export interface TravelSearchQuery {
  kind: TravelProviderKind;
  origin?: string;
  destination: string;
  travelDate?: string;
  returnDate?: string;
  passengers: number;
  classOrRoomType?: string;
}

export interface TravelSearchResult {
  mode: "ENQUIRY_ONLY" | "LIVE_API";
  providerName: string;
  message: string;
  options: Array<{
    id: string;
    title: string;
    subtitle: string;
    priceINR: number | null;
  }>;
}

export interface TravelInventoryAdapter {
  kind: TravelProviderKind;
  isLiveConfigured(): boolean;
  search(query: TravelSearchQuery): Promise<TravelSearchResult>;
}

class EnquiryOnlyAdapter implements TravelInventoryAdapter {
  constructor(public kind: TravelProviderKind) {}

  isLiveConfigured(): boolean {
    return false;
  }

  async search(_query: TravelSearchQuery): Promise<TravelSearchResult> {
    return {
      mode: "ENQUIRY_ONLY",
      providerName: "Razzpurohit Travel Desk",
      message:
        "Live inventory API is not connected yet. Submit your enquiry to receive verified options and a transparent quote from our 24×7 desk.",
      options: [],
    };
  }
}

const adapters: Record<TravelProviderKind, TravelInventoryAdapter> = {
  FLIGHT: new EnquiryOnlyAdapter("FLIGHT"),
  TRAIN: new EnquiryOnlyAdapter("TRAIN"),
  BUS: new EnquiryOnlyAdapter("BUS"),
  HOTEL: new EnquiryOnlyAdapter("HOTEL"),
};

export function getTravelAdapter(kind: TravelProviderKind): TravelInventoryAdapter {
  return adapters[kind];
}
