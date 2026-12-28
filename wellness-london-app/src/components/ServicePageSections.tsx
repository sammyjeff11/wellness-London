import Link from "next/link";
import { publicOfferShortlist } from "@/lib/service-discovery";
import { explicitContentDate } from "@/lib/sitemap-dates";
import { comparisonVenueCta } from "@/lib/comparison-values";
import TrackedExternalLink from "@/components/TrackedExternalLink";
import ServiceDirectory, {
  type ServiceDirectoryFacility,
} from "@/components/ServiceDirectory";
import type { ServicePageContent } from "@/content/service-page-content";
import type { ActivityEvidenceNote } from "@/lib/activity-pages";

type ServiceIntroSectionProps = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
};

type ServiceDirectorySectionProps = {
  facilities: ServiceDirectoryFacility[];
  serviceType: string;
  emptyTitle: string;
  emptyText: string;
  prioritisedService?: string;
};

type ServiceGuidanceSectionProps = {
  eyebrow?: string;
  title: string;
  points: ServicePageContent["guidancePoints"];
};

type ServiceEvidenceSectionProps = {
  clinical?: boolean;
  title?: string;
  notes?: ActivityEvidenceNote[];
};

type ServiceInsightSectionProps = {
  eyebrow?: string;
  panels: ServicePageContent["insightPanels"];
};

type ServiceRelatedSectionProps = {
  eyebrow?: string;
  title?: string;
  links: ServicePageContent["internalLinks"];
};

type ServiceFaqSectionProps = {
  title: string;
  faqs: ServicePageContent["faqs"];
};

export function ServiceIntroSection({
  eyebrow,
  title,
  paragraphs,
}: ServiceIntroSectionProps) {
  return (
    <section className="bg-[#fbf8f1] px-5 py-14 sm:px-6 sm:py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-9 md:grid-cols-[0.95fr_1.05fr] md:items-start">
          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.24em] text-[#6f6048]">
              {eyebrow}
            </p>
            <h2 className="font-serif text-4xl font-normal leading-tight sm:text-5xl md:text-7xl">
              {title}
            </h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-[#5f574c]">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceDirectorySection({
  facilities,
  serviceType,
  emptyTitle,
  emptyText,
  prioritisedService,
}: ServiceDirectorySectionProps) {
  const picks = publicOfferShortlist(facilities);
  return (
    <section
      id="venues"
      className="surface-band-stone scroll-mt-24 px-5 py-6 sm:px-6 sm:py-8"
    >
      <div className="mx-auto max-w-6xl">
        {picks.length >= 2 ? (
          <div className="mb-6 rounded-xl border border-[#d8cebf] bg-[#fbf8f1] p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl">Start with public-access venues</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5f574c]">
                  These venues have documented public access and a listed price. Compare the exact service, inclusions and current rates before booking.
                </p>
              </div>
              <a href="#all-venues" className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">Browse all venues ↓</a>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {picks.map((venue) => {
                const cta = comparisonVenueCta(venue);
                const checked = explicitContentDate(venue.lastCheckedDate);
                return (
                  <article key={venue.slug} className="flex flex-col gap-2 rounded-lg border border-[#d8cebf] p-4">
                    <Link href={`/facility/${venue.slug}`} className="font-semibold underline-offset-4 hover:underline">{venue.name}</Link>
                    <p className="text-sm text-[#5f574c]">{venue.neighbourhood || venue.location || "London"}</p>
                    <p className="text-sm">{venue.privateOrShared || venue.accessType}</p>
                    {checked ? <p className="text-xs text-[#5f574c]">Listing information checked {checked.toISOString().slice(0, 10)}</p> : null}
                    {cta ? <TrackedExternalLink href={cta.href} eventName="listing_cta_click"
                      ariaLabel={`${cta.type === "booking" ? "Check booking at" : "Visit website for"} ${venue.name} (opens in new tab)`}
                      properties={{ facility_slug: venue.slug, facility_name: venue.name, service_type: serviceType, source: "service_shortlist", cta_type: cta.type }}
                      className="mt-auto inline-flex min-h-11 items-center text-sm underline underline-offset-4">
                      {cta.type === "booking" ? "Check booking ↗" : "Venue website ↗"}
                    </TrackedExternalLink> : null}
                  </article>
                );
              })}
            </div>
            <Link href={`/compare?venues=${encodeURIComponent(picks.map((venue) => venue.slug).join(","))}`}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#29241d] px-5 py-2 text-sm text-[#fbf8f1] hover:bg-[#3d352b]">
              Compare these {picks.length} venues
            </Link>
          </div>
        ) : null}
        <div id="all-venues" className="scroll-mt-24">
        <ServiceDirectory
          facilities={facilities}
          serviceType={serviceType}
          emptyTitle={emptyTitle}
          emptyText={emptyText}
          prioritisedService={prioritisedService}
        />
        </div>
      </div>
    </section>
  );
}

export function ServiceGuidanceSection({
  eyebrow = "How to choose",
  title,
  points,
}: ServiceGuidanceSectionProps) {
  return (
    <section className="border-y border-[#cbbda9] bg-[#29241d] px-5 py-16 text-[#fbf8f1] sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 text-[11px] uppercase tracking-[0.24em] text-[#d8cebf]">
          {eyebrow}
        </p>
        <h2 className="mb-12 max-w-3xl font-serif text-4xl font-normal leading-tight sm:text-5xl">
          {title}
        </h2>
        <div className="grid gap-8 sm:gap-10 md:grid-cols-4">
          {points.map((point) => (
            <article
              key={point.title}
              className="border-t border-[#fbf8f1]/22 pt-5"
            >
              <h3 className="mb-3 text-sm uppercase tracking-[0.18em] text-[#fbf8f1]">
                {point.title}
              </h3>
              <p className="text-sm leading-7 text-[#fbf8f1]/72">
                {point.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceEvidenceSection({
  title = "Questions to ask before booking",
  notes = [],
  clinical = false,
}: ServiceEvidenceSectionProps) {
  if (notes.length === 0) return null;

  return (
    <section className="bg-[#fbf8f1] px-5 py-12 sm:px-6 sm:py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-3xl">
          <p className="mb-4 text-[11px] uppercase tracking-[0.24em] text-[#6f6048]">
            {clinical ? "Assessment guide" : "Booking checklist"}
          </p>
          <h2 className="font-serif text-4xl font-normal leading-tight sm:text-5xl">
            {title}
          </h2>
          <p className="mt-5 text-sm leading-7 text-[#5f574c] sm:text-base sm:leading-8">
            {clinical
              ? "Check what the assessment measures, how results are interpreted and what follow-up is included."
              : "These questions help establish what the booking includes. Availability of a service does not establish its effectiveness or your suitability."}
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {notes.map((note) => (
            <article
              key={note.title}
              className="surface-inset rounded-[1rem] p-5 sm:p-6"
            >
              <h3 className="mb-3 text-xl font-medium tracking-normal text-[#29241d]">
                {note.title}
              </h3>
              <p className="text-sm leading-7 text-[#5f574c]">{note.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceInsightSection({
  eyebrow = "Before you book",
  panels,
}: ServiceInsightSectionProps) {
  return (
    <section className="surface-band-sage px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 text-[11px] uppercase tracking-[0.24em] text-[#6f6048]">
          {eyebrow}
        </p>
        <div className="grid gap-5 md:grid-cols-3">
          {panels.map((panel) => (
            <article
              key={panel.title}
              className="surface-paper-strong rounded-[1rem] p-6 sm:p-7"
            >
              <h3 className="mb-4 text-xl font-medium tracking-normal">
                {panel.title}
              </h3>
              <p className="text-sm leading-7 text-[#5f574c]">{panel.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceRelatedSection({
  eyebrow = "Continue exploring",
  title = "Related recovery guides",
  links,
}: ServiceRelatedSectionProps) {
  return (
    <section className="bg-[#fbf8f1] px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-[#d8cebf] pb-5">
          <p className="mb-2 text-[11px] uppercase tracking-[0.22em] text-[#6f6048]">
            {eyebrow}
          </p>
          <h2 className="text-2xl font-medium tracking-normal sm:text-3xl">
            {title}
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {links.map((link) => {
            const href = link.href;

            return (
              <Link
                key={href}
                href={href}
                className="surface-inset group block rounded-[1rem] p-6 transition hover:bg-[#e7ddcf] sm:p-7"
              >
                <h3 className="mb-3 text-2xl font-medium tracking-normal group-hover:underline group-hover:underline-offset-4">
                  {link.label}
                </h3>
                <p className="text-sm leading-7 text-[#5f574c]">{link.text}</p>
                <p className="mt-6 text-sm text-[#29241d]">Explore guide →</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServiceFaqSection({ title, faqs }: ServiceFaqSectionProps) {
  return (
    <section className="surface-band-stone px-5 py-16 sm:px-6 sm:py-24">
      <div className="surface-paper-strong mx-auto max-w-3xl rounded-[1.25rem] p-6 sm:p-8 md:p-10">
        <p className="mb-4 text-[11px] uppercase tracking-[0.22em] text-[#6f6048]">
          Questions
        </p>
        <h2 className="mb-8 text-2xl font-medium tracking-normal sm:mb-10 sm:text-3xl md:text-4xl">
          {title}
        </h2>
        <div className="space-y-7 sm:space-y-8">
          {faqs.map((faq) => (
            <article
              key={faq.question}
              className="border-t border-[#d8cebf] pt-6"
            >
              <h3 className="mb-3 text-lg text-[#29241d]">{faq.question}</h3>
              <p className="text-sm leading-7 text-[#5f574c]">{faq.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
