import test from "node:test";
import assert from "node:assert/strict";
import { explicitContentDate, explicitPriceCheckDate, latestContentDate } from "./sitemap-dates.ts";

test("lastmod uses explicit valid dates and does not infer a date from arbitrary text", () => {
  assert.equal(explicitContentDate("2026-02-30"), undefined);
  assert.equal(explicitContentDate("unknown"), undefined);
  assert.equal(explicitPriceCheckDate("Offer expires 19 October 2026"), undefined);
  assert.equal(explicitPriceCheckDate("Price checked 31 November 2026"), undefined);
  assert.equal(latestContentDate(), undefined);
  assert.equal(latestContentDate(explicitContentDate("2026-09-08T10:00:00.000Z"), explicitPriceCheckDate("Offer checked 19 October 2026 at https://example.com"))?.toISOString(), "2026-10-19T00:00:00.000Z");
});
