import test from "node:test";
import assert from "node:assert/strict";
import { compareServiceDiscovery, publicOfferShortlist, serviceDiscoveryRank } from "./service-discovery.ts";

const venue = { slug: "public", name: "Public", website: "https://example.com", accessType: "Public", priceFrom: "£20 per session" };
test("documented public sessions precede restricted and unknown offers regardless of completeness", () => {
  const members = { ...venue, slug: "members", name: "Members", accessType: "Members only", profileCompletenessScore: 100 };
  const unknown = { ...venue, slug: "unknown", name: "Unknown", accessType: undefined };
  const ambiguous = { ...venue, slug: "ambiguous", name: "Ambiguous", priceFrom: "£20" };
  assert.deepEqual([members, unknown, ambiguous, venue].sort(compareServiceDiscovery).map(v => v.slug), ["public", "ambiguous", "unknown", "members"]);
  assert.equal(serviceDiscoveryRank({ ...venue, website: "javascript:alert(1)" }), 3);
});
test("shortlist excludes unconfirmed units, access and links; keeps distinct operators", () => {
  const other = { ...venue, slug: "other", name: "Other", brandOperator: "Other" };
  assert.deepEqual(publicOfferShortlist([
    { ...venue, brandOperator: "Same" },
    { ...venue, slug: "second", name: "Second", brandOperator: "same" },
    { ...venue, slug: "unknown-price", priceFrom: "£10" },
    { ...venue, slug: "unknown-access", accessType: undefined },
    other,
  ]).map(v => v.slug), ["other", "public"]);
});
