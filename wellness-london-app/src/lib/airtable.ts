import { reviewedVenueDescription } from "@/lib/reviewed-venue-copy";
import { cache } from "react";
import directorySnapshot from "@/data/generated/directory-snapshot.json";
import { safeImageUrl } from "@/lib/image-utils";
import {
  extractUkPostcode,
  formatPriceFrom,
  normaliseAccessType,
} from "@/lib/facility-formatting";
import {
  canonicaliseServiceList,
  canonicalServiceSlug,
  type ServiceSlug,
} from "@/lib/taxonomy";
import { cleanPublicEditorialText } from "@/lib/useful-values";

export type AirtableImage = {
  id: string;
  url: string;
  filename: string;
  credit?: string;
  heroAllowed?: boolean;
};

export type ServiceKey =
  | "sauna"
  | "cold-plunge"
  | "cryotherapy"
  | "recovery"
  | "breathwork"
  | "yoga"
  | "meditation"
  | "red-light"
  | "hbot";

export type AirtableFacility = {
  id: string;
  slug: string;
  name: string;
  website: string;
  businessName: string;
  brandOperator: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  images: AirtableImage[];
  servicesOffered: string[];
  confirmedDiagnostics?: string[];
  sessionDuration?: string;
  serviceNames: string[];
  primaryService: string;
  secondaryServices: string[];
  serviceKeys: ServiceKey[];
  activityCategories: string[];
  activityTagsStandardized: string[];
  activityDisplayLabels: string[];
  venueTypeStandardized: string;
  themeTagsStandardized: string[];
  primaryPillar: string;
  bestForStandardized: string[];
  typeOfExperience: string[];
  accessType: string;
  overallPriceRange: string;
  googleRating: string;
  bookingLink: string;
  openingHours: string;
  editorialSummary: string;
  goodToKnow: string;
  neighbourhood: string;
  areaOfLondon: string;
  instagramLink: string;
  bestFor: string[];
  editorialVerdict: string;
  experienceType: string[];
  ambience: string;
  beginnerFriendly: string;
  premiumLevel: string;
  saunaType: string[];
  coldPlungeType: string;
  cryoType: string;
  contrastTherapyAvailable: string;
  guidedSessionsAvailable: string;
  priceFrom: string;
  priceNotes: string;
  bookingRequired: string;
  privateOrShared: string;
  towelsIncluded: string;
  showersAvailable: string;
  changingRooms: string;
  relaxationArea: string;
  nearestStation: string;
  postcode: string;
  borough: string;
  areaGroup: string;
  lastCheckedDate: string;
  verificationStatus: string;
  dataSource: string;
  profileCompletenessScore: number;
  isFeatured: boolean;
  publishStatus: string;
  indexable: boolean;
  noindexReason: string;
};

type AirtableAttachment = {
  id?: string;
  url?: string;
  filename?: string;
  credit?: string;
  heroAllowed?: boolean;
};

type AirtableSelectValue = {
  id?: string;
  name?: string;
};

type AirtableFieldValue =
  | string
  | number
  | boolean
  | AirtableSelectValue
  | (string | number | boolean | AirtableSelectValue)[]
  | null
  | undefined;

export type AirtableRecord = {
  id: string;
  fields: {
    Name?: string;
    Slug?: string;
    Website?: string;
    "Business Name"?: string;
    "Brand / Operator"?: string;
    Address?: string;
    Phone?: string;
    Email?: string;
    Description?: string;
    Images?: AirtableAttachment[];
    "Cover Image"?: AirtableAttachment[];
    "Services Offered"?: string[] | string;
    Services?: string[] | string;
    "Primary Service"?: AirtableFieldValue;
    "Secondary Services"?: AirtableFieldValue;
    "Activity Category"?: AirtableFieldValue;
    "Activity Tags Standardized"?: AirtableFieldValue;
    "Activity Display Labels"?: AirtableFieldValue;
    "Venue Type Standardized"?: AirtableFieldValue;
    "Theme Tags Standardized"?: AirtableFieldValue;
    "Primary Pillar"?: AirtableFieldValue;
    "Best For Standardized"?: AirtableFieldValue;
    "Type of Experience"?: string[] | string;
    "Access Type"?: string[] | string;
    "Overall Price Range"?: string;
    "Google Rating"?: AirtableFieldValue;
    "Google Review Count"?: AirtableFieldValue;
    "Booking Link"?: string;
    "Opening Hours"?: string;
    "Editorial Summary"?: string;
    "Good To Know"?: string;
    "Confirmed Diagnostics"?: AirtableFieldValue;
    "Social Format"?: AirtableFieldValue;
    "Session Duration"?: AirtableFieldValue;
    Neighbourhood?: string[] | string;
    Neighborhood?: string[] | string;
    "Neighbourhood / Area"?: string[] | string;
    "Neighbourhood/Area"?: string[] | string;
    "Neighborhood / Area"?: string[] | string;
    Location?: string[] | string;
    "Area of London"?: string[] | string;
    "Instagram Link"?: string;
    "Best For"?: AirtableFieldValue;
    best_for?: AirtableFieldValue;
    "Editorial Verdict"?: string;
    editorial_verdict?: string;
    "Experience Type"?: AirtableFieldValue;
    experience_type?: AirtableFieldValue;
    Ambience?: AirtableFieldValue;
    ambience?: AirtableFieldValue;
    "Beginner Friendly"?: AirtableFieldValue;
    beginner_friendly?: AirtableFieldValue;
    "Premium Level"?: AirtableFieldValue;
    premium_level?: AirtableFieldValue;
    "Sauna Type"?: AirtableFieldValue;
    sauna_type?: AirtableFieldValue;
    "Cold Plunge Type"?: AirtableFieldValue;
    cold_plunge_type?: AirtableFieldValue;
    "Cryo Type"?: AirtableFieldValue;
    cryo_type?: AirtableFieldValue;
    "Contrast Therapy Available"?: AirtableFieldValue;
    contrast_therapy_available?: AirtableFieldValue;
    "Guided Sessions Available"?: AirtableFieldValue;
    guided_sessions_available?: AirtableFieldValue;
    "Price From"?: AirtableFieldValue;
    price_from?: AirtableFieldValue;
    "Price Notes"?: string;
    price_notes?: string;
    "Booking Required"?: AirtableFieldValue;
    booking_required?: AirtableFieldValue;
    "Private or Shared"?: AirtableFieldValue;
    private_or_shared?: AirtableFieldValue;
    "Towels Included"?: AirtableFieldValue;
    towels_included?: AirtableFieldValue;
    "Showers Available"?: AirtableFieldValue;
    showers_available?: AirtableFieldValue;
    "Changing Rooms"?: AirtableFieldValue;
    changing_rooms?: AirtableFieldValue;
    "Relaxation Area"?: AirtableFieldValue;
    relaxation_area?: AirtableFieldValue;
    "Nearest Station"?: string;
    nearest_station?: string;
    Postcode?: string;
    postcode?: string;
    Borough?: string;
    borough?: string;
    "Area Group"?: AirtableFieldValue;
    area_group?: AirtableFieldValue;
    "Last Checked"?: string;
    "Last Checked Date"?: string;
    last_checked_date?: string;
    "Verification Status"?: AirtableFieldValue;
    verification_status?: AirtableFieldValue;
    "Data Source"?: AirtableFieldValue;
    data_source?: AirtableFieldValue;
    "Profile Completeness Score"?: number;
    profile_completeness_score?: number;
    Featured?: boolean;
    "Is Featured"?: boolean;
    is_featured?: boolean;
    "Publish Status"?: AirtableFieldValue;
    Indexable?: boolean;
    "Noindex Reason"?: AirtableFieldValue;
  };
};

function normaliseFieldItem(
  value: Exclude<AirtableFieldValue, null | undefined | unknown[]>,
): string {
  if (value === false) return "";
  if (typeof value === "object") return value.name || "";
  return String(value);
}

function normaliseList(value: AirtableFieldValue): string[] {
  if (value === undefined || value === null || value === false) return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => normaliseFieldItem(item).split(","))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return normaliseFieldItem(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normaliseSingle(value: AirtableFieldValue): string {
  return normaliseList(value).join(", ");
}

function normaliseBooleanLabel(
  value: AirtableFieldValue,
  fallback = "Unknown",
): string {
  if (value === true) return "Yes";
  if (value === false) return "No";
  const text = normaliseSingle(value);
  return text || fallback;
}

function firstDefined<T>(...values: (T | undefined)[]): T | undefined {
  return values.find((value) => value !== undefined && value !== "") as
    | T
    | undefined;
}

function formatGoogleRating(
  ratingValue: AirtableFieldValue,
  reviewCountValue: AirtableFieldValue,
): string {
  const ratingText = normaliseSingle(ratingValue);
  const reviewCountText = normaliseSingle(reviewCountValue).replace(/,/g, "");
  const ratingMatch = ratingText.match(/\d+(?:\.\d+)?/);
  const reviewCountMatch = reviewCountText.match(/\d+/);

  if (!ratingMatch) return ratingText;

  const rating = ratingMatch[0];

  if (reviewCountMatch) {
    const count = Number(reviewCountMatch[0]);
    const formattedCount = Number.isFinite(count)
      ? count.toLocaleString("en-GB")
      : reviewCountMatch[0];
    return `${rating}/5 (${formattedCount} reviews)`;
  }

  return ratingText.includes("/5") ? ratingText : `${rating}/5`;
}

function createSlug(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return slug || fallback.toLowerCase();
}

function uniqueStrings(values: string[]) {
  const seen = new Set<string>();

  return values.reduce<string[]>((items, value) => {
    const cleaned = value.trim();
    const key = cleaned.toLowerCase().replace(/\s+/g, " ");

    if (cleaned && !seen.has(key)) {
      seen.add(key);
      items.push(cleaned);
    }

    return items;
  }, []);
}

function normaliseImages(
  value: AirtableAttachment[] | undefined,
): AirtableImage[] {
  if (!value) return [];

  return value.reduce<AirtableImage[]>((images, image) => {
    const url = safeImageUrl(image.url);
    if (!url || images.some((existing) => existing.url === url)) return images;

    images.push({
      id: image.id || url,
      url,
      filename: image.filename || "Well+ image",
      ...(image.credit ? { credit: image.credit, heroAllowed: image.heroAllowed === true } : {}),
    });

    return images;
  }, []);
}

const serviceKeyAliases: Partial<Record<ServiceSlug, ServiceKey[]>> = {
  sauna: ["sauna"],
  "infrared-sauna": ["sauna"],
  "cold-plunge": ["cold-plunge"],
  cryotherapy: ["cryotherapy"],
  "red-light-therapy": ["red-light"],
  "hyperbaric-oxygen-therapy": ["hbot"],
  breathwork: ["breathwork"],
  massage: ["recovery"],
  "float-therapy": ["recovery"],
  "contrast-therapy": ["recovery"],
};

function normaliseServiceKeys(services: string[]): ServiceKey[] {
  const keys = new Set<ServiceKey>();

  services.forEach((service) => {
    const taxonomySlug = canonicalServiceSlug(service);
    if (taxonomySlug)
      serviceKeyAliases[taxonomySlug]?.forEach((key) => keys.add(key));

    const value = service.toLowerCase();
    if (
      value.includes("recovery") ||
      value.includes("compression") ||
      value.includes("physiotherapy") ||
      value.includes("stretch")
    )
      keys.add("recovery");
    if (value.includes("yoga")) keys.add("yoga");
    if (value.includes("meditation") || value.includes("sound bath"))
      keys.add("meditation");
  });

  return Array.from(keys);
}

function hasStableSlug(record: AirtableRecord): boolean {
  return createSlug(record.fields.Slug || "", "") !== "";
}

function isPublishedIndexableRecord(record: AirtableRecord): boolean {
  const publishStatus = normaliseSingle(record.fields["Publish Status"]);
  return (
    publishStatus === "Published" &&
    record.fields.Indexable === true &&
    hasStableSlug(record)
  );
}

function mapRecordToFacility(record: AirtableRecord): AirtableFacility {
  const name = record.fields.Name || "Unnamed wellness space";
  const servicesOfferedRaw = normaliseList(record.fields["Services Offered"]);
  const activityTagsStandardized = normaliseList(
    record.fields["Activity Tags Standardized"],
  );
  const activityDisplayLabels = normaliseList(
    record.fields["Activity Display Labels"],
  );
  const primaryService = normaliseSingle(record.fields["Primary Service"]);
  const secondaryServices = normaliseList(record.fields["Secondary Services"]);
  const serviceNames = uniqueStrings([
    ...servicesOfferedRaw,
    ...activityTagsStandardized,
    ...activityDisplayLabels,
    ...normaliseList(record.fields.Services),
    primaryService,
    ...secondaryServices,
  ]);
  const servicesOffered = canonicaliseServiceList(
    uniqueStrings([
      primaryService,
      ...secondaryServices,
      ...activityDisplayLabels,
      ...activityTagsStandardized,
      ...servicesOfferedRaw,
      ...normaliseList(record.fields.Services),
    ]),
  );
  const serviceKeySource = [
    primaryService,
    ...secondaryServices,
    ...activityTagsStandardized,
    ...activityDisplayLabels,
    ...servicesOffered,
  ];
  const neighbourhood = normaliseSingle(
    firstDefined(
      record.fields.Neighbourhood,
      record.fields.Neighborhood,
      record.fields["Neighbourhood / Area"],
      record.fields["Neighbourhood/Area"],
      record.fields["Neighborhood / Area"],
      record.fields.Location,
    ),
  );
  const areaOfLondon = normaliseSingle(record.fields["Area of London"]);
  const stableSlug = createSlug(record.fields.Slug || "", record.id);
  const experienceType = normaliseList(
    firstDefined(
      record.fields["Experience Type"],
      record.fields.experience_type,
      record.fields["Type of Experience"],
    ),
  );
  const bestForStandardized = normaliseList(
    record.fields["Best For Standardized"],
  );
  const bestFor = normaliseList(
    firstDefined(
      record.fields["Best For Standardized"],
      record.fields["Best For"],
      record.fields.best_for,
      record.fields["Type of Experience"],
    ),
  );
  const priceFromValue = firstDefined(
    record.fields["Price From"],
    record.fields.price_from,
  );
  const overallPriceRange = record.fields["Overall Price Range"] || "";
  const publishStatus = normaliseSingle(record.fields["Publish Status"]);

  return {
    id: record.id,
    slug: stableSlug,
    name,
    website: record.fields.Website || "#",
    businessName: record.fields["Business Name"] || "",
    brandOperator: record.fields["Brand / Operator"] || "",
    address: record.fields.Address || "",
    phone: record.fields.Phone || "",
    email: record.fields.Email || "",
    description: reviewedVenueDescription(
      record.fields.Slug?.trim() || "",
      record.fields.Description || "",
    ),
    images: normaliseImages([
      ...(record.fields["Cover Image"] || []),
      ...(record.fields.Images || []),
    ]),
    servicesOffered,
    confirmedDiagnostics: normaliseList(record.fields["Confirmed Diagnostics"]),
    sessionDuration: normaliseSingle(record.fields["Session Duration"]),
    serviceNames,
    primaryService,
    secondaryServices,
    serviceKeys: normaliseServiceKeys(serviceKeySource),
    activityCategories: normaliseList(record.fields["Activity Category"]),
    activityTagsStandardized,
    activityDisplayLabels,
    venueTypeStandardized: normaliseSingle(
      record.fields["Venue Type Standardized"],
    ),
    themeTagsStandardized: normaliseList(
      record.fields["Theme Tags Standardized"],
    ),
    primaryPillar: normaliseSingle(record.fields["Primary Pillar"]),
    bestForStandardized,
    typeOfExperience: normaliseList(record.fields["Type of Experience"]),
    accessType: normaliseAccessType(
      normaliseSingle(record.fields["Access Type"]),
    ),
    overallPriceRange,
    googleRating: formatGoogleRating(
      record.fields["Google Rating"],
      record.fields["Google Review Count"],
    ),
    bookingLink: record.fields["Booking Link"] || "",
    openingHours: record.fields["Opening Hours"] || "",
    editorialSummary: record.fields["Editorial Summary"] || "",
    goodToKnow: cleanPublicEditorialText(record.fields["Good To Know"]),
    neighbourhood,
    areaOfLondon,
    instagramLink: record.fields["Instagram Link"] || "",
    bestFor,
    editorialVerdict:
      firstDefined(
        record.fields["Editorial Verdict"],
        record.fields.editorial_verdict,
      ) || "",
    experienceType,
    ambience: normaliseSingle(
      firstDefined(record.fields.Ambience, record.fields.ambience),
    ),
    beginnerFriendly: normaliseBooleanLabel(
      firstDefined(
        record.fields["Beginner Friendly"],
        record.fields.beginner_friendly,
      ),
    ),
    premiumLevel:
      normaliseSingle(
        firstDefined(
          record.fields["Premium Level"],
          record.fields.premium_level,
          overallPriceRange,
        ),
      ) || "Details not yet confirmed",
    saunaType: normaliseList(
      firstDefined(record.fields["Sauna Type"], record.fields.sauna_type),
    ),
    coldPlungeType:
      normaliseSingle(
        firstDefined(
          record.fields["Cold Plunge Type"],
          record.fields.cold_plunge_type,
        ),
      ) || "Unknown",
    cryoType:
      normaliseSingle(
        firstDefined(record.fields["Cryo Type"], record.fields.cryo_type),
      ) || "Unknown",
    contrastTherapyAvailable: normaliseBooleanLabel(
      firstDefined(
        record.fields["Contrast Therapy Available"],
        record.fields.contrast_therapy_available,
      ),
    ),
    guidedSessionsAvailable: normaliseBooleanLabel(
      firstDefined(
        record.fields["Guided Sessions Available"],
        record.fields.guided_sessions_available,
      ),
    ),
    priceFrom: formatPriceFrom(normaliseSingle(priceFromValue)),
    priceNotes:
      firstDefined(record.fields["Price Notes"], record.fields.price_notes) ||
      "",
    bookingRequired:
      normaliseSingle(
        firstDefined(
          record.fields["Booking Required"],
          record.fields.booking_required,
        ),
      ) || "Booking details unclear",
    privateOrShared:
      normaliseSingle(
        firstDefined(
          record.fields["Private or Shared"],
          record.fields.private_or_shared,
        ),
      ) ||
      normaliseList(record.fields["Social Format"])
        .filter((value) => /shared|private/i.test(value))
        .join(" · ") ||
      "Private/shared not confirmed",
    towelsIncluded: normaliseBooleanLabel(
      firstDefined(
        record.fields["Towels Included"],
        record.fields.towels_included,
      ),
      "Details not yet confirmed",
    ),
    showersAvailable: normaliseBooleanLabel(
      firstDefined(
        record.fields["Showers Available"],
        record.fields.showers_available,
      ),
      "Details not yet confirmed",
    ),
    changingRooms: normaliseBooleanLabel(
      firstDefined(
        record.fields["Changing Rooms"],
        record.fields.changing_rooms,
      ),
      "Details not yet confirmed",
    ),
    relaxationArea: normaliseBooleanLabel(
      firstDefined(
        record.fields["Relaxation Area"],
        record.fields.relaxation_area,
      ),
      "Details not yet confirmed",
    ),
    nearestStation:
      firstDefined(
        record.fields["Nearest Station"],
        record.fields.nearest_station,
      ) || "",
    postcode:
      firstDefined(record.fields.Postcode, record.fields.postcode) ||
      extractUkPostcode(record.fields.Address || ""),
    borough: firstDefined(record.fields.Borough, record.fields.borough) || "",
    areaGroup: normaliseSingle(
      firstDefined(
        record.fields["Area Group"],
        record.fields.area_group,
        record.fields["Area of London"],
      ),
    ),
    lastCheckedDate:
      firstDefined(
        record.fields["Last Checked"],
        record.fields["Last Checked Date"],
        record.fields.last_checked_date,
      ) || "",
    verificationStatus:
      normaliseSingle(
        firstDefined(
          record.fields["Verification Status"],
          record.fields.verification_status,
        ),
      ) || "Unverified listing",
    dataSource:
      normaliseSingle(
        firstDefined(record.fields["Data Source"], record.fields.data_source),
      ) || "Public sources",
    profileCompletenessScore:
      firstDefined(
        record.fields["Profile Completeness Score"],
        record.fields.profile_completeness_score,
      ) || 0,
    isFeatured: Boolean(
      firstDefined(
        record.fields.Featured,
        record.fields["Is Featured"],
        record.fields.is_featured,
      ),
    ),
    publishStatus,
    indexable: record.fields.Indexable === true,
    noindexReason: normaliseSingle(record.fields["Noindex Reason"]),
  };
}

const snapshotRecords =
  directorySnapshot.records as unknown as AirtableRecord[];

export function getDirectorySnapshotRecords() {
  return snapshotRecords;
}

async function loadPublishedFacilities(): Promise<AirtableFacility[]> {
  const facilities = snapshotRecords
    .filter(isPublishedIndexableRecord)
    .map(mapRecordToFacility);

  if (facilities.length === 0) {
    throw new Error(
      "The published directory snapshot is empty. Refusing to render venue pages.",
    );
  }

  return facilities;
}

export const getFacilities = cache(loadPublishedFacilities);
