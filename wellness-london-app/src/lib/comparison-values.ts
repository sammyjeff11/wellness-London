/** Treat ordering differences in multi-value source fields as the same format. */
export function normaliseSessionFormat(value?: string) {
  return (
    value
      ?.split(" · ")
      .map((part) => part.trim())
      .filter(Boolean)
      .sort()
      .join(" · ") || ""
  );
}

export function comparisonSignature(value: string | string[] | undefined) {
  const parts = (Array.isArray(value) ? value : [value || ""])
    .map((part) => part.trim().toLowerCase())
    .filter(
      (part) =>
        part &&
        !["unknown", "not confirmed", "details not yet confirmed"].includes(
          part,
        ),
    );
  return Array.from(new Set(parts)).sort().join(" | ") || "not confirmed";
}

/** Use the actual booking destination, not an operator URL duplicated in both fields. */
export function comparisonVenueCta(facility: {
  bookingLink?: string;
  website?: string;
}) {
  const booking = externalDestination(facility.bookingLink);
  const website = externalDestination(facility.website);
  if (booking && (!website || destinationKey(booking) !== destinationKey(website))) {
    return { href: booking.href, type: "booking" as const };
  }
  return website ? { href: website.href, type: "website" as const } : null;
}

function externalDestination(value?: string) {
  if (!value || !/^https?:\/\//i.test(value.trim())) return null;
  try {
    const url = new URL(value.trim());
    return !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function destinationKey(url: URL) {
  return `${url.host}${url.pathname.replace(/\/+$/, "")}${url.search}${url.hash}`;
}
