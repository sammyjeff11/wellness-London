# Attachment-specific photo approval and display (28 December 2026)

Related #141, #155; publishing still depends on #153. This change does not upload, license or publish any photographs, and does not modify the existing snapshot.

## Source of truth and operator review

- Keep the rights-holder's written permission, photographer credit, exact branch, image file, model/privacy permissions, scope and any expiry in the internal research QA record. A public press download is not sufficient if the intended use exceeds its terms. Do not use identifiable people unless permissions cover that use.
- Only after founder approval of a specific asset for commercial directory display should it be attached to that venue in Airtable. Use the attachment ID returned by Airtable, not the filename or an expiring CDN URL. Never attach an image of a different location.
- Optional long-text field `Photo Credits` on Wellness London stores a JSON array. One entry per approved attachment, for example:
  ```json
  [{"attachmentId":"attExample","approved":true,"credit":"Courtesy of Example Venue","heroAllowed":false}]
  ```
- The example is illustrative, not permission. The explicit credit must be the operator-approved public attribution. Hero reuse defaults to false; only choose true if the rights holder explicitly permits broader editorial/on-site promotional hero use.
- Plain-text attribution only. Where a licence requires a link, additional copyright notice, special placement, or other conditions the implementation cannot meet, hold the image until the necessary capability exists. The manifest must not contain internal contacts, correspondence or permission documents.
- The existing mirror workflow validates attachment IDs against this manifest, blocks unknown/duplicate/unapproved new images and previously credited images whose manifest disappeared, copies only public credit/hero permission, and retains existing reference-loss protection. Older snapshot references are grandfathered without asserting that their rights have been re-verified.
- The resulting credit appears on the corresponding venue-card photo and full-size gallery views; thumbnails show it below the photo. Newly credited photos are excluded from OpenGraph and JSON-LD image references because off-site use cannot ensure attribution.
- If permission is withdrawn, explicitly review and approve removal of all references AND remove the corresponding mirrored asset from the public directory in the same reviewed PR (check no retained references before deletion). Request any required CDN/search-cache removal. Removing an attachment alone does not unpublish its mirrored file. Escalate urgent revocations.
- Only the existing scheduled/manual GitHub workflow may publish validated snapshots. Never paste an Airtable token into chat or a PR; use a scoped read-only secret in GitHub Actions. Preview and review each publishing PR before merging.

## Acceptance

Photo/sync unit tests cover missing and malformed approvals, exact attachment matching, previous credit loss and legacy reference retention. A production-ready photo PR must additionally check the actual images/credits in mobile and desktop cards, profile gallery and lightbox, absence from social/search metadata, and no incorrect hero reuse. No rights approval is implied by the automated tests.
