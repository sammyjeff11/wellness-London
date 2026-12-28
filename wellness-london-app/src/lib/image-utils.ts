export function isSafeImageUrl(value?: string | null): value is string {
  if (!value) return false;

  const trimmedValue = value.trim();
  if (!trimmedValue) return false;

  return trimmedValue.startsWith("/") && !trimmedValue.startsWith("//");
}

export function safeImageUrl(value?: string | null) {
  return isSafeImageUrl(value) ? value.trim() : undefined;
}

/** Newly attributed photos are restricted to venue listings/cards unless the
 * rights record explicitly authorises editorial hero reuse. Legacy unchanged. */
export function canUseVenueHero(image: { credit?: string; heroAllowed?: boolean }) {
  return !image.credit || image.heroAllowed === true;
}
