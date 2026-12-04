"use client";

import {
  normaliseSessionFormat,
  comparisonSignature,
  comparisonVenueCta,
} from "@/lib/comparison-values";
import { venuePrice } from "@/lib/venue-pricing";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import TrackedExternalLink from "@/components/TrackedExternalLink";
import type { FacilityCardFacility } from "@/components/FacilityCard";
import { getUsefulServiceLabels } from "@/lib/discovery-labels";
import { trackEvent } from "@/lib/analytics";
import {
  getSavedVenueSnapshot,
  parseSavedVenueSlugs,
  subscribeToSavedVenues,
} from "@/lib/saved-venues";
import { isUsefulValue } from "@/lib/useful-values";

type VenueComparisonProps = {
  facilities: FacilityCardFacility[];
  initialSlugs: string[];
};

type ComparisonRow = {
  label: string;
  value: (facility: FacilityCardFacility) => string | string[] | undefined;
};

type ComparisonGroup = {
  title: string;
  rows: ComparisonRow[];
};

function useful(value?: string) {
  return isUsefulValue(value) ? value : undefined;
}

const comparisonGroups: ComparisonGroup[] = [
  {
    title: "Essential details",
    rows: [
      {
        label: "Location",
        value: (facility) => facility.neighbourhood || facility.location,
      },
      {
        label: "Nearest station",
        value: (facility) => facility.nearestStation,
      },
      { label: "Price", value: (facility) => venuePrice(facility).label },
      { label: "Price details", value: (facility) => facility.priceNotes },
      { label: "Access", value: (facility) => facility.accessType },
      { label: "Venue type", value: (facility) => facility.venueType },
    ],
  },
  {
    title: "Experience",
    rows: [
      {
        label: "Services",
        value: (facility) =>
          getUsefulServiceLabels(facility.services, undefined, Infinity),
      },
      {
        label: "Session duration",
        value: (facility) => facility.sessionDuration,
      },
      {
        label: "Inclusions & conditions",
        value: (facility) => facility.goodToKnow,
      },
      {
        label: "Session format",
        value: (facility) => normaliseSessionFormat(facility.privateOrShared),
      },
      { label: "Booking", value: (facility) => facility.bookingRequired },
      {
        label: "Guided sessions",
        value: (facility) => facility.guidedSessionsAvailable,
      },
      { label: "Sauna type", value: (facility) => facility.saunaType },
      {
        label: "Cold plunge",
        value: (facility) =>
          facility.coldPlungeType || facility.contrastTherapyAvailable,
      },
      { label: "Cryotherapy", value: (facility) => facility.cryoType },
    ],
  },
  {
    title: "Practical facilities",
    rows: [
      { label: "Towels", value: (facility) => facility.towelsIncluded },
      { label: "Showers", value: (facility) => facility.showersAvailable },
      { label: "Changing rooms", value: (facility) => facility.changingRooms },
      { label: "Opening hours", value: (facility) => facility.openingHours },
      {
        label: "Information checked",
        value: (facility) => facility.lastCheckedDate,
      },
    ],
  },
];

function displayValue(value: string | string[] | undefined) {
  const values = Array.isArray(value)
    ? value.filter(isUsefulValue)
    : useful(value)
      ? [value as string]
      : [];
  if (values.length === 0)
    return <span className="text-[#5f574c]">Not confirmed</span>;
  const text = values.join(" · ");
  if (text.length > 180)
    return (
      <details>
        <summary className="cursor-pointer">
          {text.slice(0, 120).trim()}…{" "}
          <span className="underline">Read full details</span>
        </summary>
        <p className="mt-3">{text}</p>
      </details>
    );
  return text;
}

function ComparisonExternalCta({
  facility,
  className,
}: {
  facility: FacilityCardFacility;
  className: string;
}) {
  const cta = comparisonVenueCta(facility);
  if (!cta) return null;

  return (
    <TrackedExternalLink
      href={cta.href}
      eventName="listing_cta_click"
      properties={{
        facility_slug: facility.slug,
        source: "comparison",
        cta_type: cta.type,
      }}
      className={className}
    >
      {cta.type === "booking" ? "Book with venue" : "Visit venue website"}
      <span className="sr-only">{`: ${facility.name} (opens in a new tab)`}</span>
      <span aria-hidden="true" className="ml-1">↗</span>
    </TrackedExternalLink>
  );
}

export default function VenueComparison({
  facilities,
  initialSlugs,
}: VenueComparisonProps) {
  const savedSnapshot = useSyncExternalStore(
    subscribeToSavedVenues,
    getSavedVenueSnapshot,
    () => "[]",
  );
  const savedSlugs = useMemo(
    () => parseSavedVenueSlugs(savedSnapshot),
    [savedSnapshot],
  );
  const [chosenSlugs, setChosenSlugs] = useState<string[] | null>(() => {
    const validInitialSlugs = initialSlugs
      .filter((slug) => facilities.some((facility) => facility.slug === slug))
      .slice(0, 4);
    return validInitialSlugs.length > 0 ? validInitialSlugs : null;
  });
  const [query, setQuery] = useState("");
  const [differencesOnly, setDifferencesOnly] = useState(true);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const lastTrackedComparison = useRef("");
  const selectedSlugs = useMemo(
    () =>
      chosenSlugs ??
      savedSlugs
        .filter((slug) => facilities.some((facility) => facility.slug === slug))
        .slice(0, 4),
    [chosenSlugs, facilities, savedSlugs],
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedSlugs.length)
      url.searchParams.set("venues", selectedSlugs.join(","));
    else url.searchParams.delete("venues");
    window.history.replaceState(window.history.state, "", url);
  }, [selectedSlugs]);

  useEffect(() => {
    const signature = selectedSlugs.join(",");
    if (!signature || signature === lastTrackedComparison.current) return;
    lastTrackedComparison.current = signature;
    trackEvent("venue_comparison_view", {
      comparison_size: selectedSlugs.length,
      facility_slugs: signature,
      page_path: window.location.pathname,
    });
  }, [selectedSlugs]);

  const selectedFacilities = selectedSlugs
    .map((slug) => facilities.find((facility) => facility.slug === slug))
    .filter((facility): facility is FacilityCardFacility => Boolean(facility));
  const visibleGroups = comparisonGroups
    .map((group) => ({
      ...group,
      rows: group.rows.filter(
        (row) =>
          !differencesOnly ||
          selectedFacilities.length < 2 ||
          new Set(
            selectedFacilities.map((facility) =>
              comparisonSignature(row.value(facility)),
            ),
          ).size > 1,
      ),
    }))
    .filter((group) => group.rows.length);

  const availableFacilities = facilities.filter(
    (facility) => !selectedSlugs.includes(facility.slug),
  );
  function addVenue(addSlug: string) {
    if (
      !addSlug ||
      selectedSlugs.includes(addSlug) ||
      selectedSlugs.length >= 4
    )
      return;
    setChosenSlugs([...selectedSlugs, addSlug]);
    setQuery("");
    trackEvent("venue_comparison_add", {
      facility_slug: addSlug,
      comparison_size: selectedSlugs.length + 1,
    });
  }

  function removeVenue(slug: string) {
    setChosenSlugs(selectedSlugs.filter((item) => item !== slug));
    trackEvent("venue_comparison_remove", {
      facility_slug: slug,
      comparison_size: Math.max(0, selectedSlugs.length - 1),
    });
  }

  async function shareComparison() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Well+ venue comparison", url });
        setShareStatus("Comparison shared");
      } else {
        await navigator.clipboard.writeText(url);
        setShareStatus("Link copied");
      }
      trackEvent("venue_comparison_shared", {
        comparison_size: selectedFacilities.length,
      });
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        setShareStatus("Copy the address from your browser to share");
    }
  }

  return (
    <div>
      <section
        className="mb-6 rounded-[1.25rem] border border-[#b9ab97] bg-[#ded4c5] p-4 sm:p-5"
        aria-label="Comparison controls"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label
              htmlFor="add-comparison-venue"
              className="mb-2 block text-sm font-medium text-[#29241d]"
            >
              Add a venue
            </label>
            <div className="max-w-2xl">
              <input
                id="add-comparison-venue"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={selectedSlugs.length >= 4}
                placeholder={
                  selectedSlugs.length >= 4
                    ? "Four venues selected"
                    : "Search by venue or neighbourhood"
                }
                autoComplete="off"
                aria-describedby="comparison-search-help"
                className="min-h-12 w-full rounded-lg border border-[#b9ab97] bg-[#fbf8f1] px-4 text-base"
              />
              <p
                id="comparison-search-help"
                className="mt-2 text-xs text-[#5f574c]"
              >
                Type a name, then choose a result to add it.
              </p>
              {query.trim() && selectedSlugs.length < 4 ? (
                <div className="mt-2 rounded-lg border border-[#b9ab97] bg-[#fbf8f1]">
                  <ul aria-label="Matching venues">
                    {availableFacilities
                      .filter((facility) =>
                        `${facility.name} ${facility.neighbourhood || facility.location || ""}`
                          .toLowerCase()
                          .includes(query.trim().toLowerCase()),
                      )
                      .slice(0, 8)
                      .map((facility) => (
                        <li key={facility.slug}>
                          <button
                            type="button"
                            onClick={() => addVenue(facility.slug)}
                            className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-[#d8cebf] px-4 py-3 text-left text-sm hover:bg-[#f4efe6]"
                          >
                            <span>
                              {facility.name}
                              <span className="block text-xs text-[#5f574c]">
                                {facility.neighbourhood || facility.location}
                              </span>
                            </span>
                            <span>Add +</span>
                          </button>
                        </li>
                      ))}
                  </ul>
                  {!availableFacilities.some((facility) =>
                    `${facility.name} ${facility.neighbourhood || facility.location || ""}`
                      .toLowerCase()
                      .includes(query.trim().toLowerCase()),
                  ) ? (
                    <p role="status" className="p-4 text-sm">
                      No matching venues. Try another name or area.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            <p className="mt-2 text-xs text-[#70695d]">
              Compare up to four venues. Missing information is shown clearly.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/shortlist"
              className="inline-flex min-h-12 items-center rounded-full border border-[#9f907b] px-5 text-sm font-medium"
            >
              Saved venues
            </Link>
            {selectedFacilities.length >= 2 ? (
              <button
                type="button"
                onClick={shareComparison}
                className="inline-flex min-h-12 items-center rounded-full border border-[#9f907b] bg-[#fbf8f1] px-5 text-sm font-medium transition hover:bg-white"
              >
                Share comparison
              </button>
            ) : null}
          </div>
        </div>
        {shareStatus ? (
          <p className="mt-3 text-sm font-medium text-[#5f574c]" role="status">
            {shareStatus}
          </p>
        ) : null}
      </section>

      {selectedFacilities.length >= 2 ? (
        <section aria-labelledby="comparison-quick-heading" className="mb-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="comparison-quick-heading" className="text-lg font-semibold text-[#29241d]">
              At a glance
            </h2>
            <p className="text-xs text-[#5f574c]">
              Check price basis and access rules before booking.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {selectedFacilities.map((facility) => (
              <article key={facility.slug} className="flex min-w-0 flex-col rounded-xl border border-[#d8cebf] bg-[#fbf8f1] p-3 sm:p-4">
                <h3 className="text-sm font-semibold leading-5">
                  <Link href={`/facility/${facility.slug}`} className="underline-offset-4 hover:underline">
                    {facility.name}
                  </Link>
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#5f574c]">
                  {facility.neighbourhood || facility.location || "London"}
                </p>
                <dl className="mt-3 space-y-2 border-t border-[#d8cebf] pt-3 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-[#70695d]">Published price</dt>
                    <dd className="mt-1 font-semibold leading-5">
                      {venuePrice(facility).label || "Not confirmed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#70695d]">Access</dt>
                    <dd className="mt-1 leading-5">{useful(facility.accessType) || "Not confirmed"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#70695d]">Session</dt>
                    <dd className="mt-1 leading-5">
                      {useful(facility.sessionDuration) || "Duration not confirmed"}
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-col items-start pt-3">
                  <ComparisonExternalCta
                    facility={facility}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#29241d] px-2.5 py-2 text-center text-sm font-medium leading-5 text-[#fbf8f1] transition hover:bg-[#4a3f30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29241d]"
                  />
                  <Link href={`/facility/${facility.slug}`} className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">
                    View details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {selectedFacilities.length >= 2 ? (
        <div className="mb-4 flex flex-wrap gap-5 text-sm">
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={differencesOnly}
              onChange={(event) => {
                setDifferencesOnly(event.target.checked);
                trackEvent("comparison_differences_toggled", {
                  enabled: event.target.checked,
                  comparison_size: selectedFacilities.length,
                  page_path: window.location.pathname,
                });
              }}
            />
            Highlight differences only
          </label>
          <p className="self-center text-xs leading-5 text-[#5f574c]">
            {differencesOnly
              ? "Showing only details that vary between these venues."
              : "Showing all available information, including shared details."}
          </p>
          {selectedFacilities.length > 2 ? (
            <label className="flex min-h-11 items-center gap-2 md:hidden">
              <input
                type="checkbox"
                checked={showAllMobile}
                onChange={(event) => setShowAllMobile(event.target.checked)}
              />
              Show all {selectedFacilities.length} venues (scroll across)
            </label>
          ) : null}
        </div>
      ) : null}
      {selectedFacilities.length === 0 ? (
        <section className="rounded-[1.25rem] border border-[#d8cebf] bg-[#fbf8f1] p-7 sm:p-10">
          <p className="editorial-eyebrow">No venues selected</p>
          <h2 className="mt-4 text-4xl font-medium">
            Choose two places to see the differences.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-8 text-[#5f574c]">
            Add venues above or return to the directory and save the places that
            interest you.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#29241d] px-6 text-sm font-medium text-[#fbf8f1]"
          >
            Explore venues
          </Link>
        </section>
      ) : (
        <section
          className="overflow-hidden rounded-[1.35rem] border border-[#b9ab97] bg-[#fbf8f1] shadow-[0_20px_52px_rgba(41,36,29,0.08)]"
          aria-label={`Comparison of ${selectedFacilities.length} venues`}
        >
          {differencesOnly && selectedFacilities.length >= 2 && visibleGroups.length === 0 ? (
            <div className="border-b border-[#d8cebf] p-5 text-sm leading-6 text-[#5f574c]">
              No differences are recorded for these fields. This does not establish that
              the venues offer identical bookings. Turn off “Highlight differences only”
              to review the available details and check unconfirmed information.
            </div>
          ) : null}
          <div
            className={`max-h-[75dvh] overflow-auto ${showAllMobile ? "" : "comparison-pair"} focus-visible:ring-2 focus-visible:ring-[#6f6048]`}
            tabIndex={0}
            role="region"
            aria-label="Venue comparison table; scroll horizontally for all venues"
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Compare venue prices, access, services and practical details.
                Not confirmed means information is unavailable.
              </caption>
              <thead className="sticky top-0 z-20">
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-40 bg-[#eee7dc] p-4 text-sm"
                  >
                    {selectedFacilities.length} venues
                    <br />
                    <span className="font-normal">
                      Scroll across to compare
                    </span>
                  </th>
                  {selectedFacilities.map((facility) => (
                    <th
                      key={facility.slug}
                      scope="col"
                      className="w-60 min-w-60 border-l border-[#d8cebf] bg-[#eee7dc] p-4 align-top"
                    >
                      <Link
                        href={`/facility/${facility.slug}`}
                        className="block min-h-14 text-base font-semibold leading-6 underline-offset-4 hover:underline"
                      >
                        {facility.name}
                      </Link>
                      <p className="mt-2 text-sm font-normal">
                        {facility.neighbourhood || facility.location}
                      </p>
                      <div className="mt-3 flex flex-col items-start gap-2 text-sm font-normal">
                        {selectedFacilities.length === 1 ? (
                          <ComparisonExternalCta
                            facility={facility}
                            className="inline-flex min-h-11 items-center underline underline-offset-4"
                          />
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeVenue(facility.slug)}
                          className="min-h-11 underline underline-offset-4"
                          aria-label={`Remove ${facility.name} from comparison`}
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              {visibleGroups.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th
                      colSpan={selectedFacilities.length + 1}
                      scope="colgroup"
                      className="bg-[#29241d] px-4 py-3 text-sm text-[#fbf8f1]"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label}>
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-b border-r border-[#d8cebf] bg-[#f5f0e7] p-4 text-sm font-medium"
                      >
                        {row.label}
                      </th>
                      {selectedFacilities.map((facility) => (
                        <td
                          key={facility.slug}
                          className="border-b border-r border-[#e3d9cb] p-4 align-top text-sm leading-6"
                        >
                          {displayValue(row.value(facility))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
              <tbody>
                <tr>
                  <th
                    scope="row"
                    className="sticky left-0 bg-[#f5f0e7] p-4 text-sm font-medium"
                  >
                    Published source
                  </th>
                  {selectedFacilities.map((facility) => (
                    <td key={facility.slug} className="p-4 text-sm">
                      {facility.website?.startsWith("http") ? (
                        <a
                          href={facility.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4"
                        >
                          Operator website ↗
                        </a>
                      ) : (
                        "Not confirmed"
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
