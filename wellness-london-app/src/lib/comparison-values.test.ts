import assert from "node:assert/strict";
import test from "node:test";
import {
  comparisonSignature,
  comparisonVenueCta,
  normaliseSessionFormat,
} from "./comparison-values.ts";

test("mixed public session formats filter consistently regardless of source order", () => {
  assert.equal(
    normaliseSessionFormat("Shared / communal · Private / individual"),
    normaliseSessionFormat("Private / individual · Shared / communal"),
  );
  assert.notEqual(
    normaliseSessionFormat("Private / individual"),
    normaliseSessionFormat("Shared / communal"),
  );
  assert.equal(normaliseSessionFormat(undefined), "");
});
test("comparison differences ignore ordering but retain substantive differences", () => {
  assert.equal(
    comparisonSignature(["Sauna", "Cold plunge"]),
    comparisonSignature(["Cold plunge", "sauna"]),
  );
  assert.notEqual(
    comparisonSignature("£60 introductory session"),
    comparisonSignature("£60 standard session"),
  );
  assert.equal(
    comparisonSignature(undefined),
    comparisonSignature("Not confirmed"),
  );
  assert.notEqual(
    comparisonSignature(undefined),
    comparisonSignature("Not included"),
  );
});

test("comparison CTAs distinguish a booking page from an operator website", () => {
  const website = "https://venue.example/";
  assert.deepEqual(
    comparisonVenueCta({ website, bookingLink: "https://venue.example/book" }),
    { href: "https://venue.example/book", type: "booking" },
  );
  assert.deepEqual(
    comparisonVenueCta({ website, bookingLink: "http://venue.example" }),
    { href: website, type: "website" },
  );
  assert.deepEqual(
    comparisonVenueCta({ website, bookingLink: "https://venue.example/#booking" }),
    { href: "https://venue.example/#booking", type: "booking" },
  );
  assert.deepEqual(
    comparisonVenueCta({ website, bookingLink: "not available" }),
    { href: website, type: "website" },
  );
  assert.deepEqual(
    comparisonVenueCta({ bookingLink: "https://book.example/session" }),
    { href: "https://book.example/session", type: "booking" },
  );
  assert.equal(
    comparisonVenueCta({ bookingLink: "javascript:alert(1)", website: "/relative" }),
    null,
  );
});
