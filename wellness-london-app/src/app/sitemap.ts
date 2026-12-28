import type { MetadataRoute } from "next";
import directorySnapshot from "@/data/generated/directory-snapshot.json";
import { getFacilities } from "@/lib/airtable";
import { activityPages } from "@/lib/activity-pages";
import { collections } from "@/lib/collections";
import { dedupeFacilities } from "@/lib/dedupe-facilities";
import { toDirectoryFacility } from "@/lib/facility-presenters";
import { getAvailableNeighbourhoods } from "@/lib/location-directory";
import { neighbourhoodPages } from "@/lib/neighbourhood-pages";
import { pillarPages } from "@/lib/pillar-pages";
import { longevityServicePages } from "@/lib/longevity-service-pages";
import { absoluteUrl } from "@/lib/site";
import { getPublishedMultiLocationBrands } from "@/lib/brand-pages";
import { explicitContentDate, explicitPriceCheckDate, latestContentDate } from "@/lib/sitemap-dates";
import { isUsefulValue } from "@/lib/useful-values";

const directorySnapshotLastModified = explicitContentDate(directorySnapshot.generatedAt);
// Explicit date of the substantial booking/shortlist changes in this revision.
const discoveryRevision = explicitContentDate("2026-12-28");
const revisedPaths = new Set([
  "/sauna-london", "/infrared-sauna-london", "/cold-plunge-london", "/contrast-therapy-london",
  "/cryotherapy-london", "/red-light-therapy-london",
  ...longevityServicePages.map((page) => page.href),
  ...collections.filter((collection) => collection.slug.startsWith("best-")).map((collection) => collection.href),
  "/luxury-wellness-spaces-london", "/editorial/best-saunas-london", "/editorial", "/site-map",
]);

type SitemapRoute = { path: string; priority: number; lastModified?: Date };

const staticRoutes: SitemapRoute[] = [
  { path: "", priority: 1 },
  { path: "/explore", priority: 0.95 },
  { path: "/brands", priority: 0.82 },
  { path: "/services", priority: 0.9 },
  ...pillarPages.map((pillar) => ({ path: pillar.href, priority: 0.9 })),
  ...longevityServicePages.map((page) => ({ path: page.href, priority: 0.84 })),
  { path: "/neighbourhoods", priority: 0.82 },
  { path: "/assisted-stretching-london", priority: 0.78 },
  { path: "/collections", priority: 0.82 },
  ...collections.map((collection) => ({ path: collection.href, priority: 0.8 })),
  { path: "/quiet-wellness-spaces-london", priority: 0.72 },
  { path: "/luxury-wellness-spaces-london", priority: 0.72 },
  { path: "/editorial", priority: 0.72 },
  { path: "/editorial/best-saunas-london", priority: 0.74 },
  { path: "/editorial/best-cryotherapy-london", priority: 0.74 },
  { path: "/editorial/infrared-sauna-vs-traditional-sauna", priority: 0.72 },
  { path: "/guides/sauna-london-guide", priority: 0.72 },
  { path: "/the-edit", priority: 0.68 },
  { path: "/contact", priority: 0.55 },
  { path: "/claim-listing", priority: 0.58 },
  { path: "/work-with-well-plus", priority: 0.58 },
  { path: "/recovery-london", priority: 0.85 },
  { path: "/stress-regulation-london", priority: 0.75 },
  ...activityPages.map((activity) => ({ path: activity.href, priority: 0.8 })),
  { path: "/central-london-wellness", priority: 0.7 },
  { path: "/east-london-wellness", priority: 0.7 },
  { path: "/west-london-wellness", priority: 0.7 },
  { path: "/north-london-wellness", priority: 0.7 },
  { path: "/south-london-wellness", priority: 0.7 },
  { path: "/how-we-curate", priority: 0.55 },
  { path: "/editorial-standards", priority: 0.55 },
  { path: "/site-map", priority: 0.6 },
];

function isSitemapFacility(facility: ReturnType<typeof toDirectoryFacility>) {
  return Boolean(
    isUsefulValue(facility.slug) &&
    isUsefulValue(facility.description) &&
    facility.slug === facility.slug.toLowerCase()
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const facilities = await getFacilities();
  const directoryFacilities = dedupeFacilities(facilities.map(toDirectoryFacility));
  const brandRoutes: SitemapRoute[] = getPublishedMultiLocationBrands(facilities)
    .map(({ brand }) => ({
      path: `/brand/${brand.slug}`,
      priority: 0.76,
      lastModified: directorySnapshotLastModified,
    }));
  const neighbourhoodRoutes: SitemapRoute[] = getAvailableNeighbourhoods(directoryFacilities, neighbourhoodPages)
    .map(({ page }) => ({ path: page.href, priority: 0.78, lastModified: directorySnapshotLastModified }));

  const uniqueRoutes = new Map([...staticRoutes, ...brandRoutes, ...neighbourhoodRoutes].map((route) => [route.path, route]));
  const routeEntries = [...uniqueRoutes.values()].map((route) => ({
    url: absoluteUrl(route.path || "/"),
    lastModified: latestContentDate(route.lastModified, revisedPaths.has(route.path) ? discoveryRevision : undefined),
    changeFrequency: "weekly" as const,
    priority: route.priority,
  }));

  const facilityEntries = facilities.map(toDirectoryFacility)
    .filter(isSitemapFacility)
    .map((facility) => ({
      url: absoluteUrl(`/facility/${facility.slug}`),
      lastModified: latestContentDate(explicitContentDate(facility.lastCheckedDate), explicitPriceCheckDate(facility.priceNotes)),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [...routeEntries, ...facilityEntries];
}
