import test from "node:test";
import assert from "node:assert/strict";
import { canUseVenueHero } from "./image-utils.ts";

test("credited image is venue-only unless promotional hero reuse is approved", () => {
  assert.equal(canUseVenueHero({}), true);
  assert.equal(canUseVenueHero({credit:"Courtesy of Venue"}), false);
  assert.equal(canUseVenueHero({credit:"Courtesy of Venue",heroAllowed:false}), false);
  assert.equal(canUseVenueHero({credit:"Courtesy of Venue",heroAllowed:true}), true);
});
