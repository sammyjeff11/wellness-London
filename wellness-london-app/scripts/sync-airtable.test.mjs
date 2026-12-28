import { test } from "node:test";
import { strict as assert } from "node:assert";
import { validatePhotoRetention, validateMirroredImageFiles } from "./sync-airtable.mjs";

const image = { id: "attA", url: "/venues/venue/attA.jpg" };
const row = (fields = {}) => ({ id: "rec1", fields: { Slug: "venue", "Publish Status": "Published", Indexable: true, ...fields } });
test("photo retention blocks loss of previously published references, without silently retaining removed photos", () => {
  const previous = [row({"Cover Image": [image], Images: [image]})];
  assert.throws(() => validatePhotoRetention(previous, [row()]), /Published photo references would be removed/);
  assert.throws(() => validatePhotoRetention(previous, [row({Images: [image]})]), /Cover Image/);
  assert.deepEqual(validatePhotoRetention(previous, [row({"Cover Image": [image], Images: [image]})]), []);
  assert.equal(validatePhotoRetention(previous, [row()], true).length, 2);
  assert.deepEqual(validatePhotoRetention(previous, []), []);
});
test("mirrored assets must be files in the correct venue directory, with no traversal", async () => {
  await assert.rejects(validateMirroredImageFiles([row({Images: [{url:"/venues/venue/../wrong.jpg"}]})]), /Invalid local image path/);
  await assert.rejects(validateMirroredImageFiles([row({Images: [image]})]), /Missing image file/);
  await validateMirroredImageFiles([row()]);
});

test("new photos require a matching explicit reviewed public credit and cannot leak private fields", async () => {
  const { applyApprovedPhotoCredits } = await import("./sync-airtable.mjs");
  assert.throws(() => applyApprovedPhotoCredits(row({Images: [image]}), undefined, row()), /New photo needs/);
  const next = row({Images: [{...image, credit: "forged", heroAllowed: true}]});
  const manifest = JSON.stringify([{attachmentId: "attA", approved: true, credit: "Courtesy of Example Venue"}]);
  const reviewed = applyApprovedPhotoCredits(next, manifest, row());
  assert.equal(reviewed.fields.Images[0].credit, "Courtesy of Example Venue");
  assert.equal(reviewed.fields.Images[0].heroAllowed, false);
  assert.throws(() => applyApprovedPhotoCredits(row({Images: [image]}), undefined, reviewed), /lost its approval manifest/);
  assert.throws(() => applyApprovedPhotoCredits(row({Images: [image]}), JSON.stringify([{attachmentId:"attA",approved:true,credit:"person@example.com"}]), row()), /Invalid/);
  assert.throws(() => applyApprovedPhotoCredits(row({Images: [image]}), JSON.stringify([{attachmentId:"attA",approved:true,credit:"Example",privateNotes:"secret"}]), row()), /Invalid/);
  assert.throws(() => applyApprovedPhotoCredits(row({Images: [image]}), JSON.stringify([{attachmentId:"other",approved:true,credit:"Example"}]), row()), /Invalid/);
  assert.deepEqual(applyApprovedPhotoCredits(row({Images:[image]}), undefined, row({Images:[image]})).fields.Images, [image]);
});

test("manifest preserves per-attachment hero scope and rejects duplicate approvals", async () => {
  const { applyApprovedPhotoCredits } = await import("./sync-airtable.mjs");
  const second = { id: "attB", url: "/venues/venue/attB.jpg" };
  const approvals = [{attachmentId:"attA",approved:true,credit:"Courtesy of A",heroAllowed:true},{attachmentId:"attB",approved:true,credit:"Courtesy of B"}];
  const result = applyApprovedPhotoCredits(row({Images:[image, second]}), JSON.stringify(approvals), row());
  assert.deepEqual(result.fields.Images.map(x=>[x.credit,x.heroAllowed]), [["Courtesy of A",true],["Courtesy of B",false]]);
  assert.throws(() => applyApprovedPhotoCredits(row({Images:[image]}), JSON.stringify([approvals[0],approvals[0]]), row()), /duplicate/);
  assert.deepEqual(applyApprovedPhotoCredits(row({Images:result.fields.Images}), undefined, result, true).fields.Images,result.fields.Images);
});
