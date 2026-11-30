# Media Registry: sha1 Field Clarification (closes the PR #111 open item)

Date: 2026-11-06. Written by billi (controller) to close the one open item
carried since the PR #111 homepage-imagery audit of 2026-10-28:

> "Unresolved: all 48 registry sha1 values do NOT match vendored WebP
> blobs (48/48 mismatch), needs coordinator clarification/label
> (plausibly original-file hash, Commons API check 403, not confirmed)."
> (final28-verification-2026-10-28.md)

## What the registry sha1 field actually is

The `sha1` stored in `docs/media-registry/index.json` and
`index-batch2.json` is the SHA-1 hash of the **original file on Wikimedia
Commons**, exactly as the Commons `imageinfo` API reports it for that
file. It was recorded at harvest time, next to `file_title` and
`direct_url` (the original file URL), and it identifies the source file.
It was never the hash of the vendored copy.

The vendored copies under `public/images/` are re-encodes: originals
(JPG/PNG) were converted to WebP and resized for the site. A re-encode
changes the bytes, so its SHA-1 cannot match the original file's SHA-1.
The 48/48 "mismatch" found by the #111 audit is therefore expected by
construction. It is not evidence of wrong, swapped or corrupted images.

## Proof (run 2026-11-06, Commons API, imageinfo sha1)

A sample of 8 records drawn from both registry indexes was compared
against the live Commons `imageinfo` sha1 for the same file titles.
Result: **8 / 8 exact matches** between the registry value and the live
Commons original-file hash.

| Registry file_title | Registry sha1 (first 12) | Live Commons sha1 (first 12) |
|---|---|---|
| Abu Dhabi Skyline fron Corniche Rd.JPG | 584ca42486e4 | 584ca42486e4 |
| Cross Colosseum Rome Italy.jpg | 16054f744482 | 16054f744482 |
| 1 Maldives, Indian Ocean, Asia.jpg | e87779b19a22 | e87779b19a22 |
| Sydney (AU), Coast, Australian Fur Seals, 2019 | e4866a599e37 | e4866a599e37 |
| Statue of Liberty Paris 2007-05-29.jpg | 7252369c1765 | 7252369c1765 |
| Sargodha City Flag.png | 218fffc84aa2 | 218fffc84aa2 |
| Kuwait Towers2025.jpg | 2ce3924a16fe | 2ce3924a16fe |
| Mutrah, Muscat (20130331-DSC04111).jpg | a89e5de6cbbb | a89e5de6cbbb |

Method note: titles were sent to the Commons API in one batched
`action=query, prop=imageinfo, iiprop=sha1` request; the API's
`normalized` mapping was applied before comparing (the API returns
titles with spaces, not underscores). One earlier comparison attempt in
this audit failed on exactly that keying detail and reported false
"not found" results; the corrected run above is the valid one.

## What actually guards image identity

The registry's integrity check that matters is licence + creator, and
that was re-verified separately: the 2026-10-22 sample
(`verification-sample-2026-10-22.md`) re-checked 24 records against live
Commons metadata and found 24/24 exact matches, zero mismatches. The
sha1 field's job is narrower: it pins which original file a record
refers to, so a future re-verification can detect if the Commons file
itself is ever replaced upstream.

## Labelling rule from now on

Read the registry `sha1` field as "SHA-1 of the original Commons file
(imageinfo)". Do not compare it against vendored WebP blobs. If a local
integrity hash of vendored files is ever needed, record it as a separate
field (`local_sha1`) computed from the file in `public/images/`.

**Status: the PR #111 sha1 open item is CLOSED by this clarification.**
No registry values were changed; none needed changing.
