import { bookingType, venuePrice, type PriceInput } from "./venue-pricing.ts";
import { venueBookingPriority } from "./venue-access.ts";
import { comparisonVenueCta } from "./comparison-values.ts";

type DiscoveryVenue = PriceInput & {
  slug: string;
  name: string;
  website?: string;
  bookingLink?: string;
  brandOperator?: string;
  businessName?: string;
  profileCompletenessScore?: number;
};

/** Ranking measures documented booking practicality, not service quality or availability. */
export function serviceDiscoveryRank(venue: DiscoveryVenue) {
  const access = venueBookingPriority({ accessType: venue.accessType, bookingCategory: bookingType(venue) });
  if (access === 2) return 5;
  if (access === 1) return 4;
  const destination = comparisonVenueCta(venue);
  if (!destination) return 3;
  if (bookingType(venue) === "session") return 0;
  const { basis } = venuePrice(venue);
  if (basis !== "unconfirmed" && basis !== "basis unconfirmed") return 1;
  return 2;
}

export function compareServiceDiscovery(a: DiscoveryVenue, b: DiscoveryVenue) {
  return serviceDiscoveryRank(a) - serviceDiscoveryRank(b) ||
    (b.profileCompletenessScore ?? 0) - (a.profileCompletenessScore ?? 0) ||
    a.name.localeCompare(b.name);
}

/** Only explicitly public, priced, linkable offers; do not repeat the same operator. */
export function publicOfferShortlist<T extends DiscoveryVenue>(venues: T[], limit = 3): T[] {
  const seen = new Set<string>();
  const picks: T[] = [];
  for (const venue of [...venues].sort(compareServiceDiscovery)) {
    if (serviceDiscoveryRank(venue) > 1) continue;
    const brand = (venue.brandOperator || venue.businessName || venue.name).trim().toLowerCase();
    if (seen.has(brand)) continue;
    seen.add(brand);
    picks.push(venue);
    if (picks.length >= limit) break;
  }
  return picks;
}
