import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FacilityCard from "@/components/FacilityCard";
import JsonLd from "@/components/JsonLd";
import ServiceDirectory, { type ServiceDirectoryFacility } from "@/components/ServiceDirectory";
import { getFacilities } from "@/lib/airtable";
import {
  collections,
  directoryFacilityScore,
  facilityMatchesCollection,
  getCollection,
  getCuratedPicks,
  excludeSelectedPicks,
} from "@/lib/collections";
import { dedupeFacilities } from "@/lib/dedupe-facilities";
import { toDirectoryFacility } from "@/lib/facility-presenters";
import { absoluteUrl } from "@/lib/site";
import { getSocialWellnessProfiles, type SocialWellnessProfile } from "@/lib/social-wellness";

export const dynamicParams = false;

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);

  if (!collection) {
    return { title: "Collection not found | Well+" };
  }

  return {
    title: collection.metaTitle,
    description: collection.metaDescription,
    alternates: { canonical: collection.href },
    openGraph: {
      title: collection.metaTitle,
      description: collection.metaDescription,
      url: absoluteUrl(collection.href),
      type: "website",
    },
  };
}

function itemListJsonLd(collectionTitle: string, collectionHref: string, facilities: ServiceDirectoryFacility[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: collectionTitle,
    url: absoluteUrl(collectionHref),
    itemListElement: facilities.map((facility, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/facility/${facility.slug}`),
      name: facility.name,
    })),
  };
}

function breadcrumbJsonLd(collectionTitle: string, collectionHref: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Collections",
        item: absoluteUrl("/collections"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: collectionTitle,
        item: absoluteUrl(collectionHref),
      },
    ],
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = getCollection(slug);

  if (!collection) notFound();

  const isSocialDiscovery = "socialDiscovery" in collection && collection.socialDiscovery === true;
  const isBestCollection = collection.slug.startsWith("best-");
  const prioritisedService =
    "prioritisedService" in collection ? collection.prioritisedService : undefined;
  const [facilities, socialProfiles] = await Promise.all([
    getFacilities(),
    isSocialDiscovery ? getSocialWellnessProfiles() : Promise.resolve(new Map<string, SocialWellnessProfile>()),
  ]);
  const directoryFacilities = dedupeFacilities(facilities.map(toDirectoryFacility));
  const collectionFacilities = dedupeFacilities(
    directoryFacilities
      .filter((facility) => facilityMatchesCollection(facility, collection, socialProfiles.get(facility.slug)))
      .sort((a, b) =>
        directoryFacilityScore(b, undefined, socialProfiles.get(b.slug)) -
        directoryFacilityScore(a, undefined, socialProfiles.get(a.slug))
      )
  );
  const curatedPicks = getCuratedPicks(collectionFacilities, collection.featuredSections, socialProfiles);
  const directoryHref: Record<string, string> = {
    "best-cold-plunge-london": "/cold-plunge-london",
    "best-contrast-therapy-london": "/contrast-therapy-london",
  };
  const broadDirectoryHref = directoryHref[collection.slug];
  const separateDirectory = Boolean(broadDirectoryHref);
  const selectedFacilities = dedupeFacilities(curatedPicks.flatMap(({ facility }) => facility ? [facility] : []));
  const visibleFacilities = separateDirectory ? selectedFacilities : collectionFacilities;
  const otherFacilities = isBestCollection ? excludeSelectedPicks(collectionFacilities, selectedFacilities.map(venue => venue.slug)) : collectionFacilities;
  const compareHref = `/compare?venues=${encodeURIComponent(selectedFacilities.slice(0, 4).map((venue) => venue.slug).join(","))}`;


  return (
    <main className="min-h-screen bg-[#f4efe6] text-[#29241d]">
      <JsonLd data={[itemListJsonLd(collection.title, collection.href, visibleFacilities), breadcrumbJsonLd(collection.title, collection.href)]} />

      <section className="px-5 py-8 sm:px-6 sm:py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-2 text-sm text-[#70695d]">
            <Link href="/" className="underline-offset-4 hover:text-[#29241d] hover:underline">Home</Link>
            <span>/</span>
            <Link href="/collections" className="underline-offset-4 hover:text-[#29241d] hover:underline">Collections</Link>
          </nav>

          <div className="rounded-[1.6rem] border border-[#d8cebf]/75 bg-[#fbf8f1] p-5 shadow-[0_24px_70px_rgba(41,36,29,0.06)] sm:p-8 md:p-10">
            <p className="editorial-eyebrow mb-5">{collection.eyebrow}</p>
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
              <div>
                <h1 className="font-serif text-[3.2rem] font-normal leading-[0.94] tracking-[-0.02em] sm:text-6xl md:text-7xl">
                  {collection.title}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-[#5f574c] sm:text-lg sm:leading-8">
                  {collection.heroText}
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-[#d8cebf]/75 bg-[#f4efe6] p-5 sm:p-6">
                <p className="text-sm leading-6 text-[#5f574c]">
                  {isSocialDiscovery
                    ? "Built from explicit venue-format and community-programming signals — not assumptions about who goes there."
                    : "Compare current London venues using confirmed services, practical details and suitability for this particular experience."}
                </p>
                <p className="mt-4 text-[2rem] font-serif leading-none tracking-[-0.045em]">
                  {isBestCollection ? selectedFacilities.length : collectionFacilities.length} {isBestCollection ? "editorial picks" : "London spaces"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-8 sm:px-6 sm:pb-12">
        <div className="mx-auto grid max-w-6xl gap-5 border-b border-[#d8cebf]/70 pb-10 md:grid-cols-[0.7fr_1.3fr] md:gap-10">
          <p className="editorial-eyebrow">Editor&apos;s note</p>
          <div className="space-y-5 text-base leading-8 text-[#5f574c] sm:text-lg sm:leading-9">
            {collection.introParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="editorial-eyebrow mb-3">Selected by use case</p>
              <h2 className="font-serif text-[2.35rem] font-normal leading-[1.02] tracking-[-0.02em] sm:text-5xl">
                Where to start.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-[#5f574c] sm:text-base sm:leading-7">
              {isSocialDiscovery
                ? "Editorial selections use observable programming such as recurring sessions, events, communal sauna and social spaces."
                : "Each selection is set editorially and must continue to satisfy the confirmed service and format requirements for its use case."}
            </p>
          </div>

          {isBestCollection ? (
            <div className="mb-5 flex flex-wrap items-center gap-4">
              {selectedFacilities.length >= 2 ? <Link href={compareHref} className="inline-flex min-h-11 items-center rounded-full bg-[#29241d] px-5 py-2 text-sm text-[#fbf8f1]">Compare {Math.min(selectedFacilities.length, 4)} selected venues</Link> : null}
              {separateDirectory ? <Link href={broadDirectoryHref!} className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">Browse the full directory →</Link> : <a href="#other-venues" className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">Browse more matching venues ↓</a>}
            </div>
          ) : null}
          <div className="grid gap-6 md:grid-cols-2">
            {curatedPicks.map(({ section, facility }) => (
              <article key={section.label} className="rounded-[1.35rem] border border-[#d8cebf]/75 bg-[#fbf8f1] p-5 sm:p-6">
                <p className="editorial-eyebrow mb-3">{section.label}</p>
                <p className="mb-5 text-sm leading-6 text-[#5f574c] sm:text-base sm:leading-7">{section.description}</p>
                {facility ? (
                  <FacilityCard
                    facility={facility}
                    source={`collection_${collection.slug}`}
                    compact
                    showOperatorLink
                    prioritisedService={section.prioritisedService}
                  />
                ) : (
                  <div className="rounded-[1.1rem] border border-dashed border-[#d8cebf] bg-[#f4efe6] p-5 text-sm leading-6 text-[#5f574c]">
                    This editorial selection is being reviewed. {separateDirectory ? <Link href={broadDirectoryHref!} className="underline">Browse the full directory.</Link> : "Browse the matching directory below."}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {separateDirectory ? (
        <section className="px-5 pb-12 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-xl border border-[#d8cebf] bg-[#fbf8f1] p-6">
            <h2 className="font-serif text-2xl">Want more options?</h2>
            <p className="mt-2 text-sm leading-6 text-[#5f574c]">The full directory includes these picks and other matching venues, with filters for location, access and published prices.</p>
            <Link href={broadDirectoryHref!} className="mt-4 inline-flex min-h-11 items-center font-medium underline underline-offset-4">Explore the full directory →</Link>
          </div>
        </section>
      ) : (
      <section id="other-venues" className="scroll-mt-24 px-5 py-8 sm:px-6 sm:py-12 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7">
            <p className="editorial-eyebrow mb-3">
              {isBestCollection ? "Other matching venues" : "Full directory"}
            </p>
            <h2 className="font-serif text-[2.35rem] font-normal leading-[1.02] tracking-[-0.02em] sm:text-5xl">
              {isBestCollection ? "More matching venues" : "Compare every matching venue."}
            </h2>

          </div>
          <ServiceDirectory
            facilities={otherFacilities}
            serviceType={`collection_${collection.slug}`}
            prioritisedService={prioritisedService}
            emptyTitle="No matching collection venues yet."
            emptyText="The Well+ directory does not currently include a live venue that matches this collection. Check back as the directory expands."
          />
        </div>
      </section>
      )}
    </main>
  );
}
