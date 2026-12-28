export type PriceInput = {
  slug?: string; priceFrom?: string; priceNotes?: string; goodToKnow?: string;
  accessType?: string; description?: string;
};

// Airtable's existing Good To Know and optional Price Notes support a human-readable,
// amount-bound statement. Price changes must not inherit an unrelated historic basis.
const priceKinds = ["public session", "introductory offer", "concession", "membership", "assessment", "consultation", "combined visit", "group booking"] as const;
type PriceKind = typeof priceKinds[number];

function explicitPriceBasis(venue: PriceInput, amount: number): { kind: PriceKind; basis: string } | null | undefined {
  const notes = [venue.priceNotes || "", venue.goodToKnow || ""].join("\n");
  const statements = [...notes.matchAll(/Listed price:\s*£([\d,]+(?:\.\d{1,2})?)\s*[—–-]\s*([^;\n]+);\s*(.+?)\.(?=\s|$)/gi)];
  if (!/Listed price:/i.test(notes)) return undefined;
  // Ambiguous, incomplete or conflicting statements fail closed.
  if (statements.length !== 1 || (notes.match(/Listed price:/gi) || []).length !== 1) return null;
  const [, rawAmount, rawKind, basis] = statements[0];
  const kind = rawKind.trim().toLowerCase() as PriceKind;
  if (Number(rawAmount.replace(/,/g, "")) !== amount || !priceKinds.includes(kind) || !basis.trim()) return null;
  if (kind === "public session" && /members only|membership required|members \+ hotel guests/i.test(venue.accessType || "")) return null;
  return { kind, basis: basis.trim() };
}

/** Keep the published amount and its basis together. Unknown units are never session prices. */
export function venuePrice(venue: PriceInput) {
  const amount = Number(venue.priceFrom?.replace(/,/g, "").match(/£?\s*(\d+(?:\.\d+)?)/)?.[1]);
  if (!amount || !Number.isFinite(amount)) return { label: "", comparable: Infinity, basis: "unconfirmed" };
  const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 }).format(amount).replace(/\.00$/, "");
  const notes = `${venue.priceNotes || ""} ${venue.goodToKnow || ""}`;
  const slug = venue.slug || "";
  let basis = "basis unconfirmed";
  let comparable = Infinity;
  const explicit = explicitPriceBasis(venue, amount);
  if (explicit !== undefined) {
    if (!explicit) return { label: `From ${money} · basis unconfirmed`, comparable, basis };
    const { kind } = explicit;
    basis = kind === "public session" ? explicit.basis : `${kind} · ${explicit.basis}`;
    return { label: `From ${money} · ${basis}`, comparable: kind === "public session" ? amount : Infinity, basis };
  }
  // Legacy source evidence is amount-bound. A changed amount requires a new explicit statement.
  if (slug === "arc-canary-wharf" && amount === 49) basis = "introductory three-class pack · new customers";
  else if (slug === "bxr-lab" && amount === 45) { basis = "introductory 45-minute LAB session"; }
  else if (slug === "cloud-twelve" && amount === 65) { basis = "30-minute infrared sauna"; comparable = amount; }
  else if (slug === "sael-spa" && amount === 3000) basis = "annual membership · £250 joining fee";
  else if (slug === "the-method-club-notting-hill" && amount === 442) basis = "monthly membership · £530 joining fee · 12-month minimum";
  else if (slug === "jab-sw1-victoria" && amount === 275) basis = "monthly membership · published rates conflict; confirm current rate";
  else if (slug === "numa-oxygen-marylebone" && amount === 250) basis = "consultation · treatment costs extra";
  else if (slug.startsWith("stretchlab-") && amount === 60) basis = "introductory 50-minute assisted stretch";
  else if (slug.startsWith("rebody-") && amount === 59) basis = "introductory consultation + first session";
  else if (slug === "sauna-social-club-peckham" && amount === 9.99) basis = "unwaged concession · standard rate varies";
  else if (slug.startsWith("neko-health") && amount === 299) basis = "one-hour preventive health scan";
  else if ((slug.startsWith("bodyscan-") || slug.startsWith("bodyview-")) && amount === 189) basis = "individual DEXA scan · combined scans cost extra";
  else if (slug === "preventicum-london" && amount === 8500) basis = "Ultimate health assessment";
  else if (slug === "welbeck-heart-health" && amount === 1500) basis = "heart-health assessment package";
  else if (slug === "sea-lanes-canary-wharf" && amount === 18) basis = "swimming + sauna visit";
  else if (/members only/i.test(venue.accessType || "")) basis = "membership · billing period unconfirmed";
  else if (/per month|monthly|\/month/i.test(venue.priceFrom || "")) basis = "monthly membership";
  else if (/per year|annual|\/year/i.test(venue.priceFrom || "")) basis = "annual membership";
  else if (slug === "banya-no-1-chiswick" && amount === 35) { basis = "90-minute access · treatments extra"; comparable = amount; }
  else if (slug === "community-sauna-baths-peckham" && amount === 8) { basis = "75-minute sauna session · no cold plunge"; comparable = amount; }
  else if (((["community-sauna-baths-camberwell", "community-sauna-baths-walthamstow"].includes(slug) && amount === 9.5) || (["community-sauna-baths-hackney-wick", "community-sauna-baths-stratford"].includes(slug) && amount === 9) || (slug.startsWith("pulse-club-sauna-") && amount === 17) || (slug === "lowlu-sauna-ilford" && amount === 12.5) || (slug === "skuna-sauna-boat-canary-wharf" && amount === 15))) {
    basis = /off.?peak/i.test(notes) ? "off-peak session · peak rates vary" : "shared sauna session";
    comparable = amount;
  }
  else if (/per session|\/session/i.test(venue.priceFrom || "")) { basis = "session"; comparable = amount; }
  return { label: `From ${money} · ${basis}`, comparable, basis };
}

export function sessionPriceBand(venue: PriceInput) {
  const price = venuePrice(venue).comparable;
  return !Number.isFinite(price) ? "" : price <= 25 ? "Up to £25" : price <= 50 ? "£25–£50" : price <= 100 ? "£50–£100" : "Over £100";
}

/** Booking categories describe the published offer, never inferred public access. */
export function bookingType(venue: PriceInput) {
  const price = venuePrice(venue);
  const amount = Number(venue.priceFrom?.replace(/,/g, "").match(/£?\s*(\d+(?:\.\d+)?)/)?.[1]);
  const explicit = explicitPriceBasis(venue, amount);
  if (explicit && explicit.kind === "public session") return "session";
  if (explicit && ["introductory offer", "concession"].includes(explicit.kind)) return "offer";
  if (explicit && explicit.kind === "membership") return "membership";
  if (/membership/i.test(price.basis) || /members only|members \+ hotel guests/i.test(venue.accessType || "")) return "membership";
  if (/introductory|concession/i.test(price.basis)) return "offer";
  if (Number.isFinite(price.comparable)) return "session";
  return "unconfirmed";
}
