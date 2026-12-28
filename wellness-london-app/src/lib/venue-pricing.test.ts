import assert from "node:assert/strict";
import test from "node:test";
import { venuePrice, sessionPriceBand, bookingType } from "./venue-pricing.ts";
test("annual membership and consultation cannot rank as session prices", () => {
  const membership = venuePrice({ slug: "sael-spa", priceFrom: "From £3,000" });
  assert.match(membership.label, /annual membership.*joining fee/);
  assert.equal(membership.comparable, Infinity);
  const consultation = venuePrice({ slug: "numa-oxygen-marylebone", priceFrom: "£250" });
  assert.match(consultation.label, /consultation.*extra/);
  assert.equal(consultation.comparable, Infinity);
});
test("prices retain decimal precision and explicit session basis", () => {
  assert.equal(venuePrice({ priceFrom: "£9.50 per session" }).comparable, 9.5);
  assert.equal(sessionPriceBand({ priceFrom: "£25.50 per session" }), "£25–£50");
  assert.match(venuePrice({ priceFrom: "£25.50" }).label, /basis unconfirmed/);
  assert.equal(sessionPriceBand({ priceFrom: "£25.50" }), "");
});
test("introductory and concession prices are labelled and not sorted against ordinary sessions", () => {
  assert.match(venuePrice({ slug: "rebody-islington", priceFrom: "£59" }).label, /introductory consultation/);
  const concession = { slug: "sauna-social-club-peckham", priceFrom: "£9.99" };
  assert.match(venuePrice(concession).label, /unwaged concession/);
  assert.equal(sessionPriceBand(concession), "");
});
test("verified homepage venue prices keep their actual session basis", () => {
  const bxr = venuePrice({ slug: "bxr-lab", priceFrom: "£45" });
  assert.match(bxr.label, /£45.*introductory 45-minute LAB session/);
  assert.equal(bxr.comparable, Infinity);
  const cloudTwelve = venuePrice({ slug: "cloud-twelve", priceFrom: "£65" });
  assert.match(cloudTwelve.label, /£65.*30-minute infrared sauna/);
  assert.equal(cloudTwelve.comparable, 65);
});
test("missing or non-numeric prices stay internal rather than rendering a placeholder", () => {
  for (const priceFrom of [undefined, "£££", "Not confirmed", "0"]) {
    assert.equal(venuePrice({ priceFrom }).label, "");
    assert.equal(sessionPriceBand({ priceFrom }), "");
  }
});

test("booking filters distinguish public access from a confirmed session price", () => {
  assert.equal(bookingType({ accessType: "Public", priceFrom: "£25" }), "unconfirmed");
  assert.equal(bookingType({ priceFrom: "£25 per session" }), "session");
  assert.equal(bookingType({ accessType: "Members only" }), "membership");
  assert.equal(bookingType({ slug: "bxr-lab", priceFrom: "£45" }), "offer");
  assert.equal(bookingType({ slug: "sauna-social-club-peckham", priceFrom: "£9.99" }), "offer");
});

test("Arc introduction is a pack, not a single-session price", () => {
  const arc = { slug: "arc-canary-wharf", priceFrom: "£49" };
  assert.match(venuePrice(arc).label, /three-class pack/);
  assert.equal(venuePrice(arc).comparable, Infinity);
  assert.equal(bookingType(arc), "offer");
});

test("verified amount-bound price notes supersede historic venue-specific prices", () => {
  const ssc = { slug: "sauna-social-club-peckham", priceFrom: "£14.99", goodToKnow: "Listed price: £14.99 — public session; Essential sauna, per person. £9.99 is a concession." };
  assert.equal(venuePrice(ssc).basis, "Essential sauna, per person");
  assert.equal(venuePrice(ssc).comparable, 14.99);
  assert.equal(bookingType(ssc), "session");
  const rooftop = { slug: "rooftop-saunas-hackney", priceFrom: "£20", goodToKnow: "Listed price: £20 — public session; solo private cabin, 30 minutes, weekday off-peak. Group price differs." };
  assert.equal(venuePrice(rooftop).comparable, 20);
  assert.match(venuePrice(rooftop).label, /solo private cabin/);
  const assessment = { slug: "neko-health-victoria", priceFrom: "£299", goodToKnow: "Listed price: £299 — assessment; one-hour preventive health scan with clinician review." };
  assert.equal(venuePrice(assessment).comparable, Infinity);
  assert.equal(bookingType(assessment), "unconfirmed");
});
test("unmatched or conflicting price markers fail closed instead of reusing stale interpretations", () => {
  assert.equal(venuePrice({slug: "sauna-social-club-peckham",priceFrom:"£14.99"}).basis, "basis unconfirmed");
  assert.equal(venuePrice({slug: "arc-canary-wharf",priceFrom:"£25"}).basis, "basis unconfirmed");
  assert.equal(venuePrice({slug: "cloud-twelve",priceFrom:"£100"}).comparable, Infinity);
  assert.equal(venuePrice({slug: "pulse-club-sauna-fulham",priceFrom:"£39",goodToKnow:"Listed price: £39 — introductory offer; three classes."}).comparable, Infinity);
  const stale = {slug:"bxr-lab",priceFrom:"£45",goodToKnow:"Listed price: £70 — public session; 45-minute LAB session."};
  assert.equal(venuePrice(stale).basis, "basis unconfirmed");
  assert.equal(venuePrice({priceFrom:"£20",priceNotes:"Listed price: £20 — group booking; total for four people."}).comparable, Infinity);
  assert.equal(venuePrice({priceFrom:"£20",goodToKnow:"Listed price: £20 — public session; 30 minutes.", accessType:"Members only"}).comparable, Infinity);
});
