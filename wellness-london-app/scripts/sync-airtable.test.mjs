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
