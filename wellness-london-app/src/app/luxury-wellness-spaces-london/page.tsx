import type { Metadata } from "next";
import Link from "next/link";
import FacilityCard from "@/components/FacilityCard";
import { getFacilities } from "@/lib/airtable";
import { dedupeFacilities } from "@/lib/dedupe-facilities";
import { bookingType } from "@/lib/venue-pricing";
import { toDirectoryFacility } from "@/lib/facility-presenters";

export const metadata: Metadata = {
  title: "Luxury Wellness London: Spas, Clubs & Clinics | Well+",
  description:
    "Compare luxury wellness venues in London, including hotel spas, private saunas, members' clubs and clinic-led services.",
  alternates: {
    canonical: "/luxury-wellness-spaces-london",
  },
};

type LuxuryVenue = ReturnType<typeof toDirectoryFacility>;

function premiumCandidate(venue: LuxuryVenue) {
  return /^(£{3,4})$|\b(premium|luxury)\b/i.test(venue.premiumLevel || venue.priceRange || "");
}

export default async function LuxuryWellnessSpacesPage() {
  const facilities = await getFacilities();
  const candidates = dedupeFacilities(facilities.map(toDirectoryFacility))
    .filter(premiumCandidate)
    .sort((a, b) => (b.profileCompletenessScore || 0) - (a.profileCompletenessScore || 0));
  const groups = [
    { title: "Spas & bathhouses", description: "Compare thermal access, treatments and guest restrictions.", matches: (venue: LuxuryVenue) => /spa|bathhouse/i.test(venue.venueType || "") },
    { title: "Wellness & recovery clubs", description: "Check whether a day visit is possible or a membership is required.", matches: (venue: LuxuryVenue) => /club|recovery studio/i.test(venue.venueType || "") },
    { title: "Clinics & assessments", description: "Compare what the published assessment includes, who provides it and any additional costs.", matches: (venue: LuxuryVenue) => /clinic/i.test(venue.venueType || "") },
  ].map((group) => {
    const seen = new Set<string>();
    const venues = candidates.filter(group.matches).sort((a, b) => Number(bookingType(a) === "membership") - Number(bookingType(b) === "membership")).filter((venue) => {
      const brand = (venue.brandOperator || venue.businessName || venue.name).toLowerCase();
      if (seen.has(brand)) return false;
      seen.add(brand);
      return true;
    }).slice(0, 3);
    return { ...group, venues };
  }).filter((group) => group.venues.length > 0);

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#211d18]">
      <section className="px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <p className="mb-5 text-[11px] uppercase tracking-[0.26em] text-[#6f6048]">
            Venue shortlist / Optimise + Longevity
          </p>
          <h1 className="font-serif text-5xl font-normal leading-[0.98] sm:text-6xl md:text-7xl">
            Luxury wellness spaces in London.
          </h1>
          <p className="mt-8 max-w-3xl text-lg leading-8 text-[#5f574c]">
            Compare hotel spas, private sauna rooms, members&apos; clubs and clinic-led venues where facilities, privacy and service are part of the price.
          </p>
        </div>
      </section>

      <section className="bg-[#fbf8f1] px-5 py-10 sm:px-6 md:py-14">
        <div className="mx-auto grid max-w-6xl gap-5 border-y border-[#d8cebf]/70 py-8 md:grid-cols-3">
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[#8d7d67]">Best for</p>
            <p className="text-sm leading-7 text-[#5f574c]">
              Private treatments, high-spec facilities, attentive service and settings suited to longer or more discreet visits.
            </p>
          </div>
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[#8d7d67]">What defines luxury</p>
            <p className="text-sm leading-7 text-[#5f574c]">
              Price alone is not enough. Useful signals include privacy, staff support, facility quality, clear booking and what is actually included.
            </p>
          </div>
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[#8d7d67]">Explore further</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/optimise" className="border border-[#d8cebf] px-3 py-2 text-sm hover:bg-[#f4efe6]">Optimise</Link>
              <Link href="/longevity" className="border border-[#d8cebf] px-3 py-2 text-sm hover:bg-[#f4efe6]">Longevity</Link>
              <Link href="/reset" className="border border-[#d8cebf] px-3 py-2 text-sm hover:bg-[#f4efe6]">Reset</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#6f6048]">Selected venues</p>
              <h2 className="font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
                Compare by venue type.
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-[#5f574c] md:text-base">
              These examples have a published premium price tier and documented venue type. Price is not a quality rating or a recommendation of clinical services.
            </p>
          </div>

          <div className="space-y-10">
            {groups.map((group) => (
              <section key={group.title} className="border-t border-[#d8cebf] pt-6">
                <h3 className="font-serif text-2xl">{group.title}</h3>
                <p className="mb-5 mt-2 text-sm leading-6 text-[#5f574c]">{group.description}</p>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {group.venues.map((facility) => <FacilityCard key={facility.slug} facility={facility} source="collection_luxury_wellness" showOperatorLink />)}
                </div>
              </section>
            ))}
            {groups.length === 0 ? <p className="text-sm">No venues currently have a confirmed premium price tier and matching venue type.</p> : null}
            <Link href="/explore" className="inline-flex min-h-11 items-center underline underline-offset-4">Browse the full directory →</Link>
          </div>
        </div>
      </section>

      <section className="bg-[#29241d] px-5 py-12 text-[#fbf8f1] sm:px-6 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#d8cebf]">Editorial perspective</p>
            <h2 className="font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
              What should a higher price buy?
            </h2>
          </div>
          <div className="space-y-5 text-sm leading-8 text-[#fbf8f1]/78 md:text-base">
            <p>
              Before paying more, look for tangible inclusions: private space, thermal access, longer appointments or clearly stated staff support.
            </p>
            <p>
              The offer may be clinical, spa-led or recovery-focused, so compare inclusions rather than assuming every expensive venue provides the same experience.
            </p>
            <p>
              Check whether pool or thermal access is included, whether non-members can book, and which facilities are restricted to hotel guests or club members.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
