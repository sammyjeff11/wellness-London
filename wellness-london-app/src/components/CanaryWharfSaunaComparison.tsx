import Link from "next/link";
import TrackedExternalLink from "@/components/TrackedExternalLink";

// Editorial comparison for this page only. Directory venue records are still
// sourced from the published snapshot. Recheck operator prices before updating.
const checkedDate = "2026-12-04";
const publicSaunas = [
  {
    slug: "skuna-sauna-boat-canary-wharf",
    name: "Skuna Sauna Boat",
    location: "West India Quay",
    price: "£15 weekdays / £20 weekends",
    priceBasis: "Per person for a shared sauna session",
    included: "75 minutes including changing. Wood-fired sauna and rooftop cold plunges.",
    sourceUrl: "https://www.skunaboats.com/sauna-boat",
    bookingUrl: "https://sauna.skunaboats.com/",
  },
  {
    slug: "sea-lanes-canary-wharf",
    name: "Sea Lanes",
    location: "Eden Dock",
    price: "£18 per visit",
    priceBasis: "Swim & Sauna ticket",
    included: "Outdoor pool and waterfront sauna. No sauna-only ticket or separate cold plunge advertised.",
    sourceUrl: "https://sealanescanarywharf.co.uk/sauna/",
    bookingUrl: "https://southdownsleisure.legendonlineservices.co.uk/canary_wharf/bookingscentre/membertimetable",
  },
  {
    slug: "arc-canary-wharf",
    name: "Arc",
    location: "Crossrail Place",
    price: "Check single-session price when booking",
    priceBasis: "Single sessions are bookable; the £49 three-class intro pack is a separate offer.",
    included: "Communal sauna and ice baths. Guided and self-directed sessions; check the timetable for duration.",
    sourceUrl: "https://www.arc-community.com/canary-wharf",
    bookingUrl: "https://www.arc-community.com/book-now",
  },
];

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6f6048]";

export default function CanaryWharfSaunaComparison({
  publishedSlugs,
}: {
  publishedSlugs: string[];
}) {
  const options = publicSaunas.filter(({ slug }) => publishedSlugs.includes(slug));
  if (!options.length) return null;

  return (
    <section aria-labelledby="public-saunas" className="px-5 pb-8 sm:px-6 sm:pb-10">
      <div className="mx-auto max-w-5xl">
        <h2 id="public-saunas" className="font-serif text-3xl tracking-[-0.035em] sm:text-4xl">
          Book a sauna without a membership
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#5f574c]">
          Standard adult prices, checked against the operators on{" "}
          <time dateTime={checkedDate}>4 December 2026</time>. Confirm the price and session details when you book.
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {options.map((option) => (
            <li key={option.slug} className="flex min-w-0 flex-col rounded-[1.25rem] border border-[#d8cebf] bg-[#fbf8f1] p-5">
              <h3 className="font-serif text-2xl leading-tight">
                <Link href={`/facility/${option.slug}`} className={`underline-offset-4 hover:underline ${focus}`}>
                  {option.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-[#5f574c]">{option.location}</p>
              <p className="mt-4 font-semibold leading-snug">{option.price}</p>
              <p className="mt-1 text-sm leading-5 text-[#5f574c]">{option.priceBasis}</p>
              <p className="mb-5 mt-3 text-sm leading-6 text-[#5f574c]">{option.included}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
                <TrackedExternalLink
                  href={option.bookingUrl}
                  eventName="listing_cta_click"
                  properties={{
                    facility_slug: option.slug,
                    facility_name: option.name,
                    source: "neighbourhood_canary-wharf_sauna_comparison",
                    cta_type: "booking",
                  }}
                  className={`inline-flex min-h-11 items-center rounded-full bg-[#29241d] px-4 text-sm text-[#fbf8f1] hover:bg-[#3d352b] ${focus}`}
                >
                  Book {option.name}<span className="sr-only"> (opens in a new tab)</span>
                </TrackedExternalLink>
                <a href={option.sourceUrl} className={`inline-flex min-h-11 items-center text-sm underline underline-offset-4 ${focus}`}>
                  Operator details<span className="sr-only"> for {option.name}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-6 text-[#5f574c]">
          <strong>Members’ clubs:</strong> Third Space Canary Wharf and Wood Wharf are separate from these public options. Booking a Recovery Spa treatment does not include access to the club’s sauna.
        </p>
      </div>
    </section>
  );
}
