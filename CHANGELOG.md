2026-08-27 — Updated selected equal-visual-cap apparel masters and proof evidence — applies founder-selected fixed-Circuit production system.
2026-08-27 — Generated five transparent 2400 px / 300 dpi sticker masters and validation manifest under assets/print-art/sticker-final-system-2026-08-27/.
Why: Apply the approved sticker lockup system for the SPOKE kiss-cut sticker line; no Shopify or Printify publish/sync performed.
2026-08-30 Centered content-page body text via scoped .fae-page--centered class in faebriq.css; applied to templates/page.liquid + page.contact.liquid on draft theme faebriqtheme-launch-fix. Why: About and other content pages were left-aligned.
2026-08-30 Added brand/social/ 1200x630 og:image card (SVG outlines + editable SVG + PNG). Why: Shopify social sharing image was unset.
2026-08-30 Audited hero 'Shop the Drop' CTA; no fix applied pending confirmation of target collection handle.
2026-09-05 Added AUDIT_2026-09-05.md — independent read-only pre-traffic audit of Shopify, live theme and design-system repo.
Why: verify launch readiness before driving social traffic; four blockers found, no store/Printify changes made.
Note (corrected 2026-09-29, verified in Shopify): this note was wrong. faebriqtheme-launch-2026-08-06-review is MAIN (live); faebriqtheme-launch-fix is UNPUBLISHED. Themes match CLAUDE.md. Do not publish either without an explicit instruction.
2026-09-08 Added SOCIAL_LAUNCH_NOTES.md — reminder to link the Shop app from social profiles once the website is live.
Why: Shop app has a Follow button and in-app checkout, and renders product data only, so it is unaffected by theme work.
Note: gated on fixing product imagery first — Shop app is a pure image grid with no copy to compensate.
2026-09-08 Corrected design-decisions.md from a physical Error 404 tee sample; flagged its pride hex as unresolved.
Why: its tee description (massive 404, small italic phrase) is falsified by the sample, and its hex set exists in no other file.
Also reverted the draft theme's circuit-rule.liquid to the brand-kit palette this session had overwritten on that file's authority.
2026-09-10 Flagged design-decisions.md as sourced from a now-superseded physical sample; founder reports the design changed since 2026-09-08.
Why: prevent the 2026-09-08 sample's hex/layout claims from being read as a live spec by a future session.

2026-09-08 Regenerated 4 apparel print masters (bug/code-it/deploying-identity/off-the-clock) via tools/make_print_file.py.
Why: 2026-08-27's "equal-visual-cap" pass had silently overwritten make_print_file.py's tuned small-line2 lockup; line2 is punchline/payload and reads deadpan only when smaller, per make_print_file.py's own l2_w=0.4710 spec.
Note: sticker-final-system-2026-08-27/manifest.json now describes a superseded state for these 4 slugs; not touched. No Printify/Shopify sync performed.

2026-09-09 Fixed "It's Not a Bug. It's Me." line-2 sizing on both the sticker (final-system) and apparel-4500 masters, via new --l2-w override in tools/make_print_file.py; regenerated sticker-final-system manifest.json.
Why: default l2_w=0.4710 gave this phrase a ~0.98 size ratio (no visible hierarchy) because line2 has just over half of line1's character count — mathematically inherent to the width-fit formula, not a corruption; PR #17's restoration used the same default and did not fix it. --l2-w is opt-in per call; all other designs verified byte-identical.
Note: no Printify/Shopify sync performed.

2026-09-10 Tightened line1->line2 gap ~18% (pixel-shift, no re-render) on all 5 apparel masters + 4 matching sticker masters in assets/print-art/. Why: founder feedback that the gap read too wide on "It's Not A Bug. It's Me."; confirmed not a one-off outlier so applied to all shared-lockup designs.
2026-09-10 Per-design line2 size pass, applied to the gap-tightened baseline (not stacked): It's Not A Bug -> line2 at 85% (apparel+sticker); Code It./Deploying/Off The Clock/404 -> line2 at 75%. Why: founder judged It's Not A Bug's longer line1 needed less shrink than the shorter-phrase designs to read balanced.
Note (merge resolution, PR #19 vs PR #18): this pixel-shift pass and the 2026-09-08/09-09 make_print_file.py regeneration above both touched the same 5 files independently. Resolved in favor of this pass for all 5 (founder-reviewed, side-by-side) — the committed art now reflects the pixel-shift + per-design-scale result, not the --l2-w/small-line2 regeneration. make_print_file.py's --l2-w flag and l2_w spec are kept for future regenerations; sticker-final-system-2026-08-27/manifest.json re-validated against the final files via tools/validate_sticker_final_system.py.

2026-09-16 Added CLAUDE.md clarification that dry/deadpan brand voice is a delivery style, not low-energy/monotone.
Why: Riverside AI-avatar tone draft was written as a flat, no-energy "technician" persona under a literal reading of "dry, deadpan" — founder correctly called it boring/unsellable; locking in the correct interpretation so it isn't regenerated wrong next session.

2026-09-16 Added LAUNCH_AUDIT_2026-09-16.md — competitive research + source-level audit of faebriqtheme-launch-fix (theme 145284005955), catalogue, delivery profiles, markets, orders and discounts.
Why: final go/no-go before social traffic; live site could not be rendered (egress policy blocks faebriq.com and ufyytt-er.myshopify.com), so every check was done against theme source via the Shopify Admin API.
Note: no store, theme or Printify changes made. Headline finding — the MAIN theme is faebriqtheme-launch-2026-08-06-review and carries none of the fixes; publishing launch-fix is the one action gating launch.

2026-09-16 Added SHOPIFY_ADMIN_AUDIT_2026-09-16.md — read-only review of the admin surface the theme audit missed: sales channels, policies, payments, inventory, installed apps, analytics.
Why: founder challenged whether the first audit was complete; it was theme-only. Six new findings, two launch-blocking.
Note: no store/theme/Printify changes. Key items — Refund policy denies size refunds citing a non-existent size guide; 464 sessions have produced 2 cart adds and 0 orders; three AI agents hold write_themes.

2026-09-16 Site review pass: rewrote all 12 product descriptions + SEO fields, Contact and About page bodies (dashes removed, sticker copy de-duplicated); added theme/templates/policy.liquid, unified About page type, stripped dashes from contact template; staged corrected Refund/Shipping/Terms policies in handoff/.
Why: founder review of the live site flagged em dashes sitewide, mixed fonts on About, uncentred policy pages, and AI-sounding copy.
Note: policies and live-theme files could not be written via the connector (read-only legal scope; MAIN theme writes blocked), so both are staged in handoff/ for manual paste. Privacy policy verified dash-free, no change needed.

2026-09-16 Applied 7 template/layout fixes directly to faebriqtheme-launch-fix (new policy.liquid; About type unified; dashes removed from theme.liquid title, hero price line, index.json, collection.liquid sort, contact strings).
Why: founder review flagged mixed fonts on About, uncentred policy pages and em dashes sitewide; theme had flipped back to unpublished so connector writes were permitted.
Note: themes swapped again at 11:01:43Z (review became MAIN). Connector cannot publish or unpublish, so an external actor did it; three AI apps hold write_themes. product.liquid left for manual edit (2 entities) to avoid retyping its cart JS.

2026-09-16 Added handoff/homepage-options.html: side-by-side mockup of two homepage hero layouts (A typographic, B split with product shot), plus the competitor-research figures behind the call.
Why: founder asked to see both options before choosing a homepage structure that features products above the fold.
Note: published as an artifact for viewing. Product tiles are CSS, not real renders, so the comparison stays about layout.

2026-09-16 Built Option B homepage into faebriqtheme-launch-fix: split hero (wordmark beside a product shot, product picked via theme setting), new sitewide announcement bar, new trust row, curated 6-product grid; mirrored the 7 files into theme/.
Why: founder chose Option B from the two hero mockups; competitor research put a product, free shipping and trust facts above the fold.
Note: trimming the grid to 6 broke the catalog section's count ("12 products" over 6 cards) and its filter rail (filtering a 12-type rail over 6 cards emptied the grid), so both are now conditional on the grid holding the full collection. Also removed the last en dash, in its A-Z sort option.

2026-09-17 Published the All Products collection to the Online Store sales channel. It was published to zero channels.
Why: the homepage catalog section rendered its "select a collection" placeholder and /collections/all-products was unreachable, because an unpublished collection resolves to nil on the storefront even though the Admin API returns it normally.
Note: Online Store only. Shop, TikTok, POS and Manus left as they were, since those are separate distribution decisions.

2026-09-17 Added handoff/MANUS_BRIEF.md: a self-contained browser task brief covering the three policy replacements, the two product.liquid string edits, a sticker artwork investigation, and a homepage render check.
Why: the remaining launch items all need a logged-in browser session, which the Shopify connector cannot provide. Manus can.
Note: the three policy bodies are embedded in full so the brief needs no repo access, and the standing brand rules (no Printify sync, no price or handle changes, no theme publishing, no embroidery claim, no dashes) are stated as hard constraints.

2026-09-17 Added handoff/MANUS_BRIEF_2.md for a second Manus account: policies, the two product.liquid strings, and the sticker investigation, reordered by value and capped by time.
Why: the first run drained its credits on Shopify admin routes that never rendered, and completed none of the three.
Note: drops the homepage checks the first run already confirmed, routes around the SPA stall with deep links and a legacy-host fallback, sets hard attempt caps, and makes Task B conditional on the theme still being published.

2026-09-17 Applied the two product.liquid dash replacements directly to faebriqtheme-launch-fix (Made to order line, Production 5 to 7 line), byte-verified. Mirrored into theme/.
Why: last of the sitewide dash cleanup, held back earlier because the connector cannot write to a live theme and the file carries the cart JS.
Note: theme was unpublished by the founder for this edit; publish to see it live. No other line in the file touched.

2026-09-19 Added an Output style section to CLAUDE.md: no em dashes or en dashes in any output, hyphens still allowed.
Why: the founder wants the existing store-copy dash ban applied to chat replies and reports too, not just shipped strings.
Note: rule text only. No existing dashes elsewhere in the repo were touched.

2026-09-22 Removed all 13 em and en dashes from the four policy drafts in legal/ (ranges now read "2 to 7", parenthetical dashes rewritten as commas or full stops).
Why: the Output style rule merged in PR #22 bans dashes in store copy, and the earlier sitewide cleanup covered theme strings only, never legal/.
Note: wording is otherwise untouched and the drafts already carried their Last Updated lines. The four live Shopify policies still need a manual paste: the connector lacks write_legal_policies.

2026-09-22 Added POST_LAUNCH_TOOLS.md, logging Triple Whale and Postscript as later-stage growth tools to revisit once the store has traffic.
Why: keep post-launch tooling ideas somewhere durable without drifting MEMORY.md (current-state only) or misfiling under SOCIAL_LAUNCH_NOTES.md (social-channel-specific).

2026-09-22 Added IMAGE_INVENTORY_2026-09-22.md, built from the media on the live Shopify store (13 products, 52 images, 3 systems).
Why: to scope the imagery launch blocker before any art gets redone.

2026-09-22 Rewrote alt text on 35 live Shopify images: em dashes out, "embroidery" removed from the archived Slim Cap, circuit wording unified as "six-color rainbow pride stripe".
Why: no em dashes in store copy, never claim embroidery, and alt text now uses terms people search. Imagery decision board: https://claude.ai/artifact/9zSaBXjVRRWu1AV1kVHdtA

2026-09-23 Locked the imagery spec (IMAGERY_SPEC_2026-09-23.md: 4:5, studio hero, 4 fixed slots, serif lockup, FAEBRIQ under the stripe on stickers) and moved the flat studio shot to first on the 4 single stickers and the Sticker Sheet (live).
Why: these are Maurice's picks from the decision board. Theme card ratio NOT changed, because launch-fix is now the live theme and the tool cannot write to it.

2026-09-23 Set product cards and mobile product gallery to 4:5 in faebriqtheme-launch-fix (unpublished), faebriq.css only, uploaded and checksum-verified.
Why: the 4:5 imagery spec letterboxes inside square cards.

2026-09-23 Spec and decision board: added the FAEBRIQ spelling rule and banned the old repo mockups (garbled wordmark, wrong 404 art). The board slot examples now use the real print files.
Why: Maurice caught the misspelled brand and the wrong 404 design on the board.

2026-09-23 Set the canonical 404 design from Maurice's reference (big 404, one-line STRAIGHT NOT FOUND, stripe). Added the v3 print files (apparel 4500, sticker 2400 with FAEBRIQ), tools/make_404_v3.py and the reference image. Retired the ERROR 404 files in the spec.
Why: the repo 404 masters did not match the approved design.

2026-09-23 Added SOCIAL_LAUNCH_POSTS_2026-09-23.md: 9 Instagram launch posts (grid order, readiness per imagery spec) and 2 LinkedIn founder posts.
Why: store is open, Maurice asked for the first social posts.

2026-09-23 Rendered IG launch posts 1 and 2 as 10 slides (1080x1350) in assets/social/launch-2026-09, built by tools/make_social_slides.py.
Why: Maurice asked for the text carousels as ready-to-post images.

2026-09-23 Added an approved social bio copy entry to SOCIAL_LAUNCH_NOTES.md (Instagram/X/Threads/Bluesky and TikTok bios, plus an implementation note).
Why: founder-approved copy for a future manual account setup, logged so it isn't lost before accounts exist.

2026-09-23 Set the wordmark: sans FÆBRIQ (reference saved in assets/print-art/reference), bar at 1.35x wordmark width. Applied to IG post 1 slide 1, rule added to IMAGERY_SPEC.
Why: Maurice picked the middle version from three options.

2026-09-24 Updated CLAUDE.md stable facts: wordmark is sans FÆBRIQ with a 1.35x bar, not Instrument Serif. Product phrase lockups keep Instrument Serif.
Why: matches the 2026-09-23 wordmark decision, so future sessions do not follow the stale rule.

2026-09-24 Swapped the serif FAEBRIQ signature mark for the approved sans wordmark on all 6 sticker print files (phrase lines and bar untouched, hand-tuned pixel positions preserved) and fully rebuilt the two cap wordmark files at print resolution (3000px, was 500x200 placeholder scale) via new tools/swap_print_wordmark.py.
Why: match the 2026-09-23 wordmark decision; cap files also carried no real print resolution before.

2026-09-25 Fixed two print-lockup rules per Maurice: line1 is 100%, line2 is 75-85% of line1 (LINE2_RATIO_DEFAULT=0.80, replaces the old width-fit l2_w mechanism which sometimes gave near-zero size difference); the bar next to a printed wordmark is 1.35x that wordmark width (BAR_TO_MARK_RATIO), not the old ~7x phrase-width bar. Regenerated the 5 live stickers and the 404 v3 print files in tools/make_print_file.py and tools/make_404_v3.py, re-swapped the sans mark, corrected CLAUDE.md (product prints use Bodoni Moda, not Instrument Serif) and IMAGERY_SPEC.
Why: Maurice flagged the shipped stickers as wrong on both counts.

2026-09-23 Added faebriq_batch_v1: 10 transparent 4500x5400 terminal-style tee graphics for black garments (tools/make_batch_v1.py, manifest.json, left-chest crops) plus ETSY_LISTING_01_2026-09-23.md.
Why: Maurice asked for a 10-design batch and a corrected Etsy metadata package for listing #1.

2026-09-23 Added ETSY_LISTING_02_2026-09-23.md: corrected Etsy package for listing #2 (clean build).
Why: supplied package had 2 over-length tags and unverified fabric claims.

2026-09-23 Added faebriq_batch_v2: 2 designs (chown-identity, npm-liberation) via make_batch_v1.py --batch v2.
Why: Maurice approved the two strongest picks from the external concept list.

2026-09-25 Design-sync re-sync to claude.ai/design. Added tools/build-ds-bundle.mjs + tools/assemble-ds-bundle.mjs (npm run ds:bundle) so _ds_bundle.js is generated from the real component sources instead of hand-maintained, and bundle previews vendor React locally instead of loading it from unpkg.
Why: the shipped bundle still contained the superseded CircuitRule (stacked hairlines, not the confirmed segmented pride bar), and every preview card rendered blank wherever the CDN was unreachable.
Also corrected: the ROYGBIV sweep had missed circuit blue (#4A9EFF -> #1D5BBE) in color-circuit/brand-logos/circuit.svg, .fae-circuit-rule and CircuitRule docs still described the old style, ui_kits storefront images used Vite-absolute paths, and two cards still said "free worldwide shipping".

2026-09-27 CLAUDE.md catalog line and SOCIAL_LAUNCH_POSTS tote price corrected to match Shopify: tote is $34 (was listed $42), 3 of 6 sticker listings are still Draft.
Why: synced repo, Notion HQ and To-Do tracker against live Shopify data.

2026-09-27 Added ETSY.md placeholder codifying channel rules for a not-yet-live Etsy shop (brand facts carry over, catalog/SEO can differ per channel, same hard gates).
Why: same brand new channel is coming, future sessions should not improvise brand or gate decisions when it goes live.

2026-09-28 Read-only Shopify Admin verification session, no repo or store changes made. Confirmed live About/Contact pages and theme.liquid all say "United States and Canada" consistently (no meta-description conflict found); shop country is Canada (no false US-presence claim); 241 sessions and 0 orders in the last 30 days; no Etsy app installed in Shopify.
Why: Maurice asked to verify open questions from a prior store status check before deciding next steps.
2026-09-29 Shopify cleanup after Printify publish: restored locked prices (tees $34/36/37, crewneck $62, hoodie $68, stickers $4/5/6), archived duplicate Error 404 tee and Liberty tote, rewrote Off The Clock and Please Hold tee copy/tags/SEO (Embroidery tag removed), fixed Not A Bug title, added alt text to 24 apparel images, filled both collections.
Why: the Printify publish had overwritten Shopify prices, images and copy. Old 4:5 crewneck/hoodie/sticker shots were deleted by that publish, not recoverable from Shopify Files.
2026-09-30 Restored the 404 tee (reactivated product 10274729820227: locked prices, brand copy, tags, SEO, alt, All Products) and fixed Not A Bug tee SEO. Why: the original 404 listing had been repurposed into the Not A Bug tee, leaving no 404 tee live.
2026-10-01 Tees keep the sleeve FÆBRIQ wordmark (wordmark-faebriq-sleeve.png): CLAUDE.md apparel rule updated, sleeve line added to the 404 and Code It tee descriptions in Shopify. Why: Maurice chose to keep the sleeve mark found in Printify; front prints still carry no wordmark.
2026-10-01 Added assets/print-art/please-hold-rebranding-identity-light-4500.png (Bodoni, line2 at 80%, bar spans the wider line2); make_print_file.py now shrinks line1 instead of line2 when line2 overflows. Why: the Printify Please Hold tee used the retired Inter print and no Bodoni apparel master existed; the old fallback broke the 75-85% rule.
2026-10-01 Locked the apparel bar rule as-is in CLAUDE.md: full print width on every tee front, no resizing. Why: Maurice chose least rework; measured bar/text ratio already varies 1.02 to 1.30 across the six tee masters.
2026-10-01 Added handoff/MANUS_BRIEF_FONTS_2026-10-01.md: Manus prompt to swap the Please Hold and Deploying tee fronts to the Bodoni masters (mockups-only publish) and report fonts on crewneck, caps, sticker sheet. Why: make tee fonts consistent without more redesign.
2026-10-01 Sticker sheet: deleted the three 11x8.5 variants in Shopify (6x4 White/Transparent $11.99, Holographic $13.99 remain); 11x8.5 also unticked in Printify by Maurice. Why: the 11x8.5 sheet has four print areas and only one carried art.
2026-10-01 Please Hold and Deploying tees now serif in Shopify; set both to $34/36/37, gave Deploying tee FÆBRIQ title, copy, tags (Embroidery etc. removed), SEO, alt text; both added to All Products. Why: finish the font fix and match the other tee listings.
2026-10-01 Not A Bug tee: FÆBRIQ title, house-format copy with size guide and sleeve line, tags, $34/36/37, alt text, All Products. Also restored $34/36/37 on 404 and Code It tees, $62 on crewneck, and alt text on all three. Why: a 06:11 UTC Printify sync reset prices, tags and alt text again.
2026-10-01 Repriced to the cheapest level with reasonable profit (Printify unit cost + est. shipping + 2.9%+$0.30): tees $30/32/33/34, crewneck $42/44/45, hoodie $54/56/58, cap $32; tote stays $34; stickers unchanged pending real Printify sticker shipping. Why: Maurice wants prices people will pay to get first sales.
2026-10-01 One price for all sizes: tees $30, crewneck $42, hoodie $54 (2XL+ lowered to base). Why: Maurice/Sarah, size-based upcharges upset customers; rule added to CLAUDE.md.
2026-10-01 Stickers get a flat shipping rate ($4.99 US / $7.99 CA, profile set up via handoff/MANUS_BRIEF_STICKER_SHIPPING_2026-10-01.md); free-shipping copy narrowed to apparel/cap/tote in launch-fix theme (announcement, trust row, hero note, product template), About page, sticker descriptions, CLAUDE.md. Why: SPOKE sticker shipping (~CAD 13 to Canada) made every sticker-only order a loss.
2026-10-01 Canada sticker rate $7.99 -> $9.99 (repo, launch-fix product template, About page, 6 sticker descriptions, Manus brief); 404 Cotton Tote set to Draft. Why: SPOKE ships to Canada at ~USD 9.54, and Fulfill Engine shows the AS Colour tote at 0 variants in stock.
2026-10-01 Moved 62 apparel variants (6 tees, crewneck, hoodie) from Printify-created paid shipping profiles into the free General profile, plus 1 stray sticker variant into Stickers (SPOKE). Why: checkout was charging shipping on "free shipping" apparel. Muse brief for policy + meta + checkout check.
2026-10-01 Added the Printify location to the "Stickers (SPOKE)" shipping profile (Manus created it with only 164 Finch Ave E). Why: stock lives at Printify, so stickers had no shipping origin and showed Sold out on the storefront.
2026-10-01 Sticker descriptions (5 singles): size bullet now lists 2" and notes 2" is transparent-only (Deploying has both). Why: copy said 3"/4"/6" but every sticker sells a 2".
2026-10-01 Tote switched to the Liberty canvas tote (product 10274729852995): unarchived, house title/copy/tags/SEO/alt, $34, All Products, free General shipping profile, handle 404-straight-not-found-tote. AS Colour tote stays Draft, handle now -as-colour. Why: Fulfill Engine shows 0 stock; Liberty costs $9.67 vs $20.44. Manus brief for per-product Printify shipping costs.

2026-10-01: added assets/mockups/2026-10-01/ (27 Printify mockups + REPORT.md from Manus).
2026-10-01: Shopify: added 15 new-angle mockups (tee collar+folded x6, hoodie collar+folded, crewneck folded) with alt text; skipped fronts/cap/tote as duplicates of existing images.
2026-10-01: Shopify apparel+tote galleries rebuilt on charcoal (#0d0d0d, 4:5) via tools/mockup_to_charcoal.py; all white-ground and duplicate images deleted; 09-24 on-model shots back as slot 2 on 404 and Code It tees. Why: Maurice, no white backgrounds, no filler.
2026-10-01: Added 404-straight-not-found-tote-4500.png (tools/make_404_tote.py, sticker lockup with sans FÆBRIQ) and handoff/MANUS_BRIEF_TOTE_PRINT_SWAP_2026-10-01.md. Why: live tote prints a serif FÆBRIQ and a full-width bar.
2026-10-01: Re-composited correct prints (serif phrase, six-block bar, sans FÆBRIQ) onto existing dark model photos via tools/composite_print.py; 7 on-model shots live as slot 2 (4 tees, hoodie, crewneck, cap; cap alternate view removed). 2 tote shots held in assets/product-images/2026-10-01-model/ until the Printify swap. Why: Maurice, model pictures, dark aesthetic.
2026-10-01: Fixed old-print specks on the Off The Clock tee model shot (re-healed, re-uploaded). Added handoff/MANUS_BRIEF_MODEL_PHOTOS_2026-10-01.md: 10 multiracial models, blank garments, for compositing with true perspective. Why: Maurice wants a multiracial cast and prints that sit on the fabric.
2026-10-03: Tote brief now points to 404-straight-not-found-v3-tote-light-4500.png (phrase-width bar + sans FÆBRIQ, rule set 2026-10-01 on hero-fixes branch); removed my short-bar tote file and its 2 model composites. Why: they broke the 404 bar exception.
2026-10-04: Shopify: FÆ stickers moved to Stickers (SPOKE) profile; FÆ collection filled (5); em dashes removed (FÆ sheet title, Sticker Add-Ons, All Products, launch-fix announcement); launch-fix FÆ row subtitle + $3.99 price note.
2026-10-04: Product galleries re-rendered on the charcoal studio sweep (option 3) via tools/mockup_to_charcoal.py, 25 images replaced; close-ups cropped to 4:5.
2026-10-04: CLAUDE.md + IMAGERY_SPEC merged with hero-fixes branch (404 bar exception, launch-fix-only theme rule) plus FÆ catalog, photo ground, post-publish shipping-profile rule.
2026-10-04: Opened PR #42 (CLAUDE.md + IMAGERY_SPEC onto default branch); added handoff/MANUS_BRIEF_REMAINING_2026-10-04.md (tote swap, cap angles, 10 blank-garment model photos).
2026-10-04: Rendered the Manus post-swap tote mockup (v3 print) on the charcoal sweep as assets/mockups/2026-10-04-sweep/04-tote-A-v3.jpg; held back from Shopify until Maurice confirms the edited Printify product is the Liberty tote (Manus reported AS Colour 1001). Why: avoid a live image that does not match what ships.
2026-10-04: Liberty tote image on Shopify replaced with the v3 print mockup on the charcoal sweep. Why: Manus confirmed it edited the in-stock Liberty tote (Printify 6ab7832fd6e3b9312702eb51), so the image now matches what ships.
2026-10-04: Manus ran out of credits before the cap angles and 10 model photos; added handoff/MODEL_PROMPTS_2026-10-04.md (10 standalone prompts for any free image tool plus manual cap-angle steps). Why: unblock the model photos without Manus credits.
2026-10-04: Added --no-heal to tools/composite_print.py; composited real prints onto 4 new multiracial blank-garment model photos (Not A Bug tee, Deploying crewneck, 404 tote, Deploying tee); first three live as slot 2 (tote now has a model shot), Deploying tee held. Why: Maurice wants a multiracial cast with prints sitting in the fabric.
2026-10-04: Added handoff/MANUS_BRIEF_MODELS_REMAINING_2026-10-04.md (7 blank-garment model photos incl. a replacement Indigenous model, no cultural-style tattoos). Why: finish the multiracial cast.

2026/10/05: Live model shots swapped for 404, Code It, Off The Clock, Please Hold and Deploying tees, hoodie and cap (multiracial set, real prints composited). Old placeholder model shots deleted.
2026/10/05: Added handoff/MUSE_BRIEF_CONTINUE_2026-10-05.md (cap angles + Printify shipping costs, the two jobs Manus never finished).
2026/10/06: Cap gallery now front, model, left angle, print close-up, all on the charcoal sweep (angles from the campaign branch). Old flat cap images removed.
2026/10/06: Added crewneck collar close-up and tote print close-up on the charcoal sweep (crewneck now 4 images, tote 3).
2026/10/06: Alt text set on all 110 sticker images (11 products). Added handoff/MUSE_BRIEF_SHIPPING_COSTS_2026-10-06.md. Sticker trim not done: images could not be viewed from here.
2026/10/06: 6 tees repriced $30 to $32 (48 variants) because large-size Canada tees lost money at $30; CLAUDE.md price line updated.
2026/10/07: Added standing rule to CLAUDE.md: every order must clear a profit, no discounts or price moves that break it.
2026/10/07: Added handoff/MUSE_BRIEF_FAE_STICKER_FILES_2026-10-07.md (Muse copies the 5 FÆ sticker images to Google Drive; Shopify CDN is blocked here).

2026-09-30 Added brand/MASCOT_FAE.md: locked FÆ mascot look, revised adult/raspy voice direction, mascot content rules.
Why: first voice pass came out kids-cartoon, and AI video tests showed wordmark tees and a FÄBRIQ typo that break brand rules.

2026/10/01: added assets/campaign/awareness-2026-10 (Error State hero banner, philosophy, render script). Why: Step 2 of the store awareness design workflow.
2026/10/01: awareness hero now uses the reference sans wordmark (Inter Medium stand-in) and the gapless six-colour circuit bar. Why: match wordmark-reference-2026-09-23.jpg.
2026/10/01: make_print_file.py now draws the sticker wordmark from the sans reference (no second swap step); --type-wordmark-family now points at the sans token. Why: generator and tokens contradicted the sans wordmark rule.
2026/10/01: faebriqtheme-launch-fix (draft): header wordmark swapped from Instrument Serif text to inline SVG traced from the sans reference; header.liquid + SVG mirrored into repo. Why: header broke the sans wordmark rule.
2026/10/01: CLAUDE.md now names faebriqtheme-launch-fix as the only theme Claude may edit. Why: Maurice instruction.
2026/10/01: launch-fix header wordmark switched to a plain <img> of the SVG (fill baked to #C0C0C0). Why: inline_asset_content rendered nothing in preview.
2026/10/01: launch-fix hero h1 shows the sans wordmark SVG when the heading is FAEBRIQ (text kept as alt). Why: hero wordmark was serif.
2026/10/01: launch-fix hero logo is now a lockup with the bar at 1.35x wordmark width, scaling with screen size. Why: bar was ~2x after the SVG swap.
2026/10/01: added tools/make_dark_mockup.py (Printify mockup -> charcoal studio backdrop, option A). Why: unify product photos on a dark backdrop.
2026/10/01: added handoff/MANUS_BRIEF_MOCKUPS_2026-10-01.md (read-only Printify mockup download brief). Why: source images for real-looking product photos.
- 2026/10/01: Error State hero critique fixes: tagline 36px and brighter, left column aligned, FREE SHIPPING lifted; added 1080x1920 story/mobile version.
- render.py now uses repo font cache and the approved wordmark mask so it re-renders in any session.
- 2026/10/07: validate_sticker_final_system.py now uses getcolors() instead of set(getdata()). Why: faster, and getdata() is deprecated in Pillow 14.
2026/10/03 Added social.py: square post and carousel (01 hook, 03 message, 04 CTA) for Error State.
Slide 02 (product) held until Manus mockups land.
2026/10/04 Social critique fixes: larger shipping/swipe/tagline text, slide 04 CTA now a button; render.py dialog() gained a tag-size option (hero unchanged).
2026/10/07: CLAUDE.md: tees now $32, new rule that every order must clear a profit. Why: Printify costs showed big-size Canada tees losing money at $30.
2026/10/07: Sticker galleries trimmed to one image each (5 singles keep their _0-dark shot, matching the Full Drop sheet). FÆ stickers + FÆ sheet reframed on the 4:5 charcoal sweep (sheet stays white).
2026/10/07: FAE single stickers now die-cut on white sticker paper on the charcoal sweep (visible cut line). Both sheets unchanged.

2026/10/07: FAE single sticker photos re-cut from the FAE sheet (smooth thick white kiss-cut edge, full limbs); 5 text singles rendered on black sheets from the Full Drop.
Why: old FAE singles came from clipped source cutouts; text singles now match the Full Drop sheet. Shopify swap pending approval.
2026/10/07: FAE singles re-cut again from Maurice's 1403px FAE sheet (sharper, ~1.8x upscale vs ~4x); all 9 single sticker photos (4 FAE, 5 text) swapped live in Shopify, old images removed. Why: Maurice approved.
2026/10/07: 9 single sticker print files (transparent PNG, 2400px long side, 300dpi) cut from the FAE and Full Drop sheets into assets/print-art/2026-10-07-sticker-singles. Why: Maurice asked for separate files so Printify matches the Shopify photos.
2026-10-10 Added assets/print-art/404-straight-not-found-v3-tote-light-4500.png (tote mode in tools/make_404_v3.py): file was referenced in CLAUDE.md and IMAGERY_SPEC but never committed. Full phrase-width bar + sans FÆBRIQ per the 2026-10-01 rule.
2026-10-10 make_404_v3.py sticker mode now uses the full phrase-width bar + sans FÆBRIQ (was 1.35x bar + serif mark); 404 v3 sticker file rebuilt. Why: 2026-10-01 404 rule.
2026-10-10 Full Drop sticker sheet photo on charcoal sweep, 2048x2560 (assets/mockups/2026-10-10-sweep/); added tools/card_on_sweep.py, restored tools/mockup_to_charcoal.py from ccr-0572707a-269xb2. Why: live image was 3:2 flat black.
2026-10-10 Live phrase sticker singles (2026-10-07, from ccr-0572707a-269xb2) now carry the sans FÆBRIQ mark; on-black previews rebuilt. tools/swap_sticker_singles_wordmark.py. Why: serif mark broke the wordmark rule; Printify still has the old files.
2026-10-10 Added PRINT_PLACEMENT_SPEC.md + tools/printify_placement.py: fronts 10 in wide, top 3 in below collar (hoodie 3.5). Why: prints sit too high; placement is set in Printify, files unchanged.
2026-10-10 On-model photos for 5 tees: print centre moved to mid rib cage (0.65 collar-to-armpit, Maurice) (Code It also shrunk 17%), assets/mockups/2026-10-10-on-model/, tools/move_print_on_model.py. Hoodie left: drawstrings break the method. Why: prints looked too high.
2026-10-10 Locked front-print height in CLAUDE.md: centre at 0.65 collar-to-armpit (mid rib cage). Why: Maurice approved the on-model set.
2026-10-10 CLAUDE.md hard gate: no Printify artwork/file/placement changes without Maurice's explicit OK. Why: apparel files were swapped without asking (2026-09-26 to 10-01).
2026-10-10 Sticker photos from the sans-wordmark print files (5 singles + Full Drop sheet B) on charcoal sweep; tools/sticker_card_shots.py. Why: live sticker photos showed the old serif mark.
2026-10-10 Added tools/place_print_on_model.py: puts the real print on a blank AI garment photo at the locked 0.65 height. Why: AI photos garble print text; hoodie on-model photo is next.
2026-10-10 Logged how to measure print height (armpit = underarm crease, not shoulder seam) in CLAUDE.md, spec and both tools. Why: hoodie draft placed too high from a shoulder-seam reading.
2026-10-10 Hoodie on-model at approved height (2048x2560) in assets/mockups/2026-10-10-on-model/. Why: Maurice approved the corrected placement; drawstrings over the text still open.
- 2026/10/12: MEMORY.md: added image-gen brief lesson (pixel fidelity vs proportion). Why: saved from stale branch claude/faebriq-launch-stance-ff305l before it is deleted.
- 2026/10/12: added assets/print-art/wordmark-faebriq-sleeve.png (tee sleeve wordmark named in CLAUDE.md). Why: file existed only on old branches and was missing from the default branch.
2026-10-12 Mirrored all 30 live text files of faebriqtheme-launch-fix (now MAIN) into theme/faebriqtheme-launch-fix/, pulled read-only via Admin API.
Why: repo mirror was partial and older than the published theme; keeps a reviewable copy of what is live.
2026/10/15: merged the default branch into ccr-0572707a-269xb2; sticker singles and theme index.json taken from default. Why: default has the sans wordmark singles (2026/10/10) and the live theme mirror (2026/10/12).
2026/10/05 Added handoff/MANUS_BRIEF_CAP_FRONT_2026-10-05.md: front-on cap shot brief (delivered angles clip the lockup).
2026/10/05 Added cap.py: transparent cap cutouts (front/left/right) and carousel slide 02 (cap on lifted near-black with rim light). Carousel is now 4 of 4.
2026/10/05 Carousel critique fixes: reordered to hook/message/cap/CTA, tagline cut from hook (answer lands on 02), cap slide line "> new hardware detected", CTA "> process complete" + "> link in bio".
2026/10/06 Retouched R render artifact in cap-front mockup (print files are clean); re-rendered cap cutout and carousel slide 03.
2026/10/06 CLAUDE.md catalog line corrected from live Shopify (cap $32, tees $30, crewneck $42, hoodie $54, sticker lineup); added social/CAPTION.md with "$32 USD, free shipping".
2026/10/15: merged the cap carousel work from claude/youthful-ritchie-3hawyo without its CLAUDE.md catalog edit. Why: that edit had tees at $30; tees are $32 now (see the 2026/10/07 line).
2026/10/15: parked the FÆ intro section (theme/parked/fae-intro/) and added the Error State captions and 4:5 feed post, all from claude/faebriq-hero-fixes-02dw1g. Why: keep the useful pieces on the default branch; the live home page still uses meet-fae.
2026/10/15: CAPTIONS.md shipping line now says apparel and caps, stickers ship separately. Why: the original said free shipping across the US + Canada, which is wrong for stickers.
2026/10/15: CLAUDE.md rule: every Shopify image upload is saved to imagery/shopify/ with a MANIFEST.csv row the same day. Why: live images kept going up without a repo copy.
2026/10/15: imagery/MANIFEST.csv hoodie rows brought in line with live Shopify (new gallery 2 image 46317124321347, others shifted) and imagery/README.md file counts fixed. Why: the 2026/10/10 snapshot had drifted; new image has no file or SHA-256 yet (CDN blocked in this session).
2026/10/23: Undid the ~2026/10/19 Printify publish in Shopify: OTC + Please Hold tees back to $32, phrase stickers $4/$5/$6 (new 2" variants $4), sticker and sheet variants back in Stickers (SPOKE), both tees back in General profile, FÆ Doll + Mascot Poses set to Draft.
2026/10/23: Restored the 19 original gallery images on 13 products from imagery/shopify/ (Printify mockups detached, not deleted); MANIFEST.csv image IDs updated.
Why: the publish had synced Printify prices, variants, shipping profiles and mockups over the Shopify listings; the store now matches CLAUDE.md.
2026/10/23: MANIFEST.csv gallery-2 rows for the Code It, 404 and Deploying tees now carry the live image IDs (uploaded 2026/10/10); file, SHA-256 and size left blank because cdn.shopify.com is blocked here, same as the hoodie row.
Why: the rows still pointed at images replaced on 2026/10/10.
2026/10/23: CLAUDE.md: FÆ Doll sticker and Mascot Poses sheet recorded as parked Draft for a future line; added handoff/MUSE_BRIEF_PRINTIFY_PRICES_2026-10-23.md.
Why: Maurice decision; Printify still holds the publish-era prices and must match Shopify before any future sync.
2026/10/23: Shopify: FÆ collection refilled (4 FÆ singles + Four Poses sheet) with Printify tags swapped for house tags; OTC and Please Hold tees back in All Products.
Why: the ~2026/10/19 publish dropped republished products from their collections and added Printify tags ("Bestsellers", "Made in USA").
2026/10/23: Shopify: Sticker Add-Ons collection refilled (Not A Bug sticker, 404 sticker, Full Drop sheet).
Why: the publish had emptied it, which hid the "Add a sticker" row on every apparel page.
2026/10/23: imagery/shopify/ gained the 4 missing gallery-2 files (Code It, 404, Deploying tees, hoodie) from Muse via Google Drive; their MANIFEST.csv rows now carry file, size and SHA-256; README count 52 to 56.
Why: closes the image-record gap left by the 2026/10/10 and 2026/10/15 uploads.
2026/11/02: social/video/2026-11-02-fae-videos/ added: edit sources (compositions, sound scripts, captions, voice transcript, build notes) for 4 FÆ videos.
Why: the cloud session that made them is temporary; MP4s and raw clips stay out of git.
2026/11/03: CLAUDE.md now records faebriqtheme-launch-fix as the LIVE theme; theme mirror hero eyebrow "Now Live" to "Opening soon"; handoff/2026-11-03-audit-verification.md added.
Why: verified the external audit against Shopify; store is paused, so "Now Live" was false. Live theme not yet edited.
2026/11/06: social/video/2026-11-06-fae-reels/ added: edit sources (compositions, sound/voice scripts, status, build notes) for 4 tee reels (Deploying, Not A Bug, Please Hold, Off The Clock).
Why: the cloud session that made them is temporary; MP4s, raw media and voice WAVs stay out of git.
2026/11/08: social/newsletter/ added: newsletter Master Prompt (verbatim from Maurice) and approved hero rotation, issues 1 to 6.
Why: backup copy for the biweekly newsletter-draft scheduled task; Notion holds the working copy.
2026/11/12: newsletter Master Prompt gains a Gay calendar section: built only once a send date exists; queer leather, fetish and kink events allowed.
Why: Maiku's call on the Pig Week question; Issue #1 has no send date yet.
2026/11/13: newsletter Master Prompt: apparel is S to 3XL only. Why: live hoodie shows 4XL/5XL variants, which Maiku does not offer.
2026/11/14: Lighthouse fixes prepared (fonts via head link, homepage cards stop competing with hero image, cart drawer inert when closed); paste guide LIGHTHOUSE_FIXES_2026-11-14.md. Live theme ID is now 189810704451; repo theme mirror is stale vs live.
Why: Shopify connector cannot write the live theme, so Maurice applies them in the code editor.
2026/11/14: Off The Clock reel V02 (hoodie on screen all 18.5s) source added; 4 reels logged as Drafts in Notion Content Library.
Why: V01 broke Content OS rules (apparel half the runtime, punchline on the print, hoodie product).
2026/11/18: CLAUDE.md updated: product photo background is grey 81 with soft spotlight (charcoal retired), FÆ Doll sticker live on purpose, tote drafted 2026-11-14.
Why: Maurice's 2026-11-17 decisions; the old charcoal and Doll-parked lines would make the next session undo them.
2026/11/18: tools/mockup_to_charcoal.py retuned to grey 81 with a round spotlight (centre 95, corners 65, frame mean ~81); also changes tools/card_on_sweep.py, which imports its sweep.
Why: CLAUDE.md now sets grey 81 as the photo background; the tool still made retired charcoal.
2026/11/18: mockup tool and CLAUDE.md switched to Maurice's pick: dark grey table under one lamp (corners ~42, halo ~140 behind the garment, contact shadow).
Why: the grey 81 retune was a flat gradient; Maurice wants the real tabletop-with-a-lamp look.
2026/11/18: mockup tool ground cutoff now 85 by default, so the grey drop shadow under the cap brim no longer shows.
Why: Maurice flagged the grey crescent under the cap; checked on all 27 mockups, no print lost.
2026/11/18: mockup tool zooms full product shots ~12% (garment fills more of the frame) and adds --print-closeup (whole front print, max 2x zoom); CLAUDE.md close-up rule added.
Why: Maurice asked to scale up and fix close-ups; Printify's collar close-ups cut the slogan off in the source files.
2026/11/18: regenerated 27 studio images (front, print close-up, folded, hoodie back) into assets/mockups/2026-11-18-studio/; not uploaded.
Why: Maurice started the regeneration after the tool retune; Shopify upload is a separate step.
2026/11/19: CLAUDE.md hard gate changed: Printify to Shopify publishes allowed with a snapshot, publish-only-what-is-needed, restore checklist.
Why: Maurice wants Muse to publish the new images through Printify.
2026/11/19: Deploying tee front flat made from Maurice's reference photo with the real print file at Printify size (assets/mockups/2026-11-19-studio/, tools/flat_from_reference.py); other 8 wait for approval.
Why: the 2026-11-18 set had too little table/fabric separation; Maurice supplied a reference look.
2026/11/19: 6 tee front flats rendered at the approved reference position (print top 34.9% of body width below the top of the back collar), widths from each tee's Printify scale; tool now anchors on the print top.
Why: Maurice ruled out the 3-inch standard; photos must match the approved position, Printify placement is a separate pre-launch call.
2026/11/19: 6 tee print close-ups rendered from the reference (tools/flat_from_reference.py --closeup, print placed at close-up resolution from the 4500px files).
Why: Phase 2 after Maurice approved the 6 tee flats; folded views wait for a folded reference photo.
2026/11/19: uploaded 12 tee images to Shopify (front + print close-up per tee), gallery front/on-model/close-up, old fronts detached not deleted; files in imagery/shopify/, 20 MANIFEST rows.
Why: Maurice approved the reference-look tee set and asked to upload.
2026/11/19: Deploying tee folded image (old 2026-11-18 style) detached from the gallery, kept in Shopify Files; MANIFEST row updated.
Why: it no longer matched the new reference look; Maurice asked to fix it.
2026/11/22: CLAUDE.md cap line: embroidery verified not applicable (Duplium offers DTF only for OTTO 18-253); 15 new imagery files added (v2 models, approved references, archived drops).
Why: Maurice pushed last night's imagery bundle; zip text files left out because they were older than the repo.
2026/11/22: CLAUDE.md tote and sticker shipping lines corrected to live Shopify: AS Colour tote is the Draft, Liberty is Archived; stickers ship via "Stickers and Sheets" (free at $50+), not SPOKE.
Why: read-only Shopify check showed both lines were out of date.
2026/11/21: CLAUDE.md Hard gates: Printify publishes to Shopify are now allowed with Maurice's per-change approval, ticking only the boxes for that change.
Why: Maurice's call; Printify must match what the website shows. Old gate said never publish.
2026/11/21: Added 9 dark sticker-sheet mockups to assets/mockups/canva-sync-2026-11-21/ (composited from print files, not generated). Why: Canva-sync imagery gap; 3 apparel model shots still missing.
2026/11/22: Added 3 generated apparel model shots (hoodie, cap, tote) to assets/mockups/canva-sync-2026-11-21/, 928x1152, via Figma AI on existing credits. Why: finish Canva-sync gap; sizes follow Printify print specs.
2026/11/22: Removed my 3 Figma-generated apparel .png shots from canva-sync-2026-11-21; the newer, larger .jpg models from PR 70 stay. Why: Maurice chose the most recent versions.
2026/11/22: Full Drop front image replaced with the 2048x2560 live file (Shopify ID 46780667560003, white sheet, four stickers); MANIFEST row updated with ID, size, file size and SHA-256.
Why: repo held the stale 2026/10/10 landscape; this fix missed the PR #70 merge.
2026/11/25: Added LAUNCH_CHECKLIST.md: pre-launch items doable while the Shopify plan is paused, and launch-day steps after unpausing.
Why: Maurice keeps the plan paused until the site is fully ready, so unpause day should be one pass through a list.
2026/11/25: LAUNCH_CHECKLIST.md updated: Content OS and FAE Doll sticker items ticked, Reels section added (save MP4s, V02 review, FAE voice gate), relaunch target noted.
Why: Content OS session finished item 9; new open items came out of it.
2026/12/06: Added social/reels/WORKSHOP_FORMATS.md: FÆ workshop reel formats and locked prompt block.
Why: Maurice chose the fabric-workshop setting for all reel and promo content.
2026/12/04: tools/ai-video-studio/ added: exact source of AI Video Studio v0.1.0-beta.19 (MIT) plus FAEBRIQ-COPY.md with setup steps.
Why: cloud containers get wiped; the studio was lost once and had to be reinstalled.
2026/12/06: WORKSHOP_FORMATS.md: face now comes from the approved 404 reel frame, not text; added no-staring rules.
Why: the text-described face rendered scary; the reference frame stays warm.
2026/12/08: WORKSHOP_FORMATS.md: added the Compile the print (Rotation 1) Flow prompt and post timeline.
Why: Maurice chose the monitor-as-compiler tech device for the first workshop reel.
2026/12/08: WORKSHOP_FORMATS.md: added the Compile the print (Flow) prompt, post steps and checks.
Why: first monitor-prop format for the workshop reels.
2026/12/08: Added social/reels/2026-12-08-rotation1-404-tee-branded.mp4: Rotation 1 workshop reel, brand bug, product lower-third, end card (12 s, muted, not posted).
Why: Maurice asked to keep the branded proof in the repo; footage is upscaled 360p, to be rebuilt from the Flow original.
2026/12/09: CLAUDE.md: email signup captcha stays off, never suggest it.
Why: Maurice said it blocked real customers before.
2026/12/10: added social/reels/2026-12-10-rotation1-404-tee-voiceover.mp4 (16.8 s, voiceover, 4 s end card from the 12/08 reel). Why: Maurice sent 720p footage with voiceover for the 404 tee reel.
2026/12/10: replaced 2026-12-10-rotation1-404-tee-voiceover.mp4 with 1080x1920 build (Maurice's clean rebuild, correct wordmark bug) plus a native 1080 end card from the live Shopify front flat. Why: retire the DejaVu text and 720p end card.
2026/12/27: added 4 reel shells to social/reels/ (standup, clearance-bin, deploying-identity, after-hours): Inter captions over the old DejaVu ones, new 4 s end cards with the sans wordmark, live Shopify front photo and live price. Why: the delivered shells broke the wordmark and font rules.
2026/12/27: image record synced to live Shopify galleries for Code It tee, Deploying crewneck, Off The Clock hoodie: 10 live images saved and added, 15 old rows marked NOT IN LIVE GALLERY. Why: none of the live gallery images were recorded.
2026/12/27: added voiced versions of the 4 reel shells (social/reels/2026-12-27-*-voiced.mp4): Kokoro voice C (af_heart + am_michael blend), cuts and captions retimed to the delivery. Why: Maurice picked voice C.
2026/12/27: re-voiced 2026-12-10-rotation1-404-tee-voiceover.mp4 with voice C (same script, real-print body trimmed to 11.9 s) and rebuilt its end card from the live Shopify 404 photo. Why: one voice across the series; old end card photo was no longer live.
2026/12/27: image record synced to live Shopify gallery for the 404 tee: 3 live images saved and added, 6 old rows marked NOT IN LIVE GALLERY. Why: live gallery images were not recorded.
2026/12/27: correction to the two image-record lines above: the live images were already recorded by the base-branch backfill (files ...-2026-12-12), so the duplicate rows and files were dropped in the merge. Net change: 21 stale rows marked NOT IN LIVE GALLERY.
2026/12/28: 404 AS Colour tote set back to DRAFT in Shopify (was ACTIVE since 2026-12-23 with continue-selling on). Why: Printify catalogue shows variant 70603 out of stock; no orders were placed.
2026/12/28: fixed alt text on FAE Cape sticker gallery images 2 and 3 (were "on-model, queer man" and "close-up of front print"; now describe the cooler and suitcase shots). Why: alt text must describe the image as it is.
2026/12/28: image record synced to live Shopify galleries for 16 sticker, tote and cap products (99 images saved and added) and 51 old rows marked NOT IN LIVE GALLERY across those plus 4 tees. Why: galleries were replaced around 2026-12-20 and not recorded.
2026/12/30: Circuit Cap square front replaced by the 2026-12-12 studio front (1649x2048) via Printify, Images-only publish; on-model alt text restored; image record updated (3 rows added, 3 marked NOT IN LIVE GALLERY). Why: square photo broke the 4:5 gallery rule.
2026/12/31: CLAUDE.md theme lines updated: faebriqtheme-launch-fix-v7-rainbow7 is live and the only theme Claude may edit. Why: the file still named faebriqtheme-launch-fix, which is now unpublished.
2026/12/31: CLAUDE.md shipping lines corrected: apparel, cap and tote ship free to the US and flat $9.99 to Canada, no Quebec. Why: the file said free shipping without the Canada exception; Shopify rates and policy say otherwise.
2026/12/31: Shopify US rate description corrected to "Free shipping within the United States." Why: it also promised Canada, which pays a flat USD 9.99.
2026/12/31: added the workshop 404 reel (voice C, captions, real print composited over the AI one) and a captioned plain-backdrop version. Why: Maurice wants captions and the workshop storyline.
2026/12/31: added WORKSHOP_PLAYGROUND_PROMPT.md and a blank-tee reference frame. Why: Maurice wants varied workshop content from other models, with FÆ as the designer.
