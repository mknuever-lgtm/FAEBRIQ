# FÆ workshop: reel formats and locked prompt block

Concept (Maurice, 2026-12-06): FÆ lives and works in a physical fabric workshop where the apparel is made. All reels, videos and promo content are set there. Tech stays in the voice: terminal overlays, a build-bar monitor, glitch cuts, Bug of the week and FÆ's log.

Every video carries at least one tech element: terminal overlay line, bench monitor, 404 glitch cut, or a named format (Bug of the week, FÆ's log).

## Formats
1. FÆ presents (6 to 10 s): FÆ gestures at the garment on the mannequin; product name as a terminal line. Base template.
2. Compile the print (8 to 12 s): print loads as a progress bar, lands on the blank garment. Uses the real print file.
3. Bug of the week (8 s): FÆ at the bench with a tag `bug: ... status: closed`.
4. Cut and ship (6 to 8 s): FÆ cuts out a sticker and presses it onto a laptop lid. Add-on format.
5. Shop log (6 s): FÆ's log one-liner, ambient filler.
6. Size check (6 s): tape measure on the size guide. S to 3XL only, one price per size.
7. Order up (8 s): folding the garment, "made to order, ships in 5 to 7 business days". Only once checkout is live.

## Prompt block (locked)
```
CHARACTER: FÆ exactly as in the attached reference frame. Do not
redescribe or redesign the face. Keep the small dark button eyes and
the warm rainbow-stitched grin from the reference. Same proportions
every shot. Gender-neutral.

POSE AND EXPRESSION: body turned three-quarters toward the garment,
face angled between the camera and the garment, never staring dead-on
at the camera. Eyes small, in the reference position, no extra white
around them, no glow. Cheeky, warm, a little sly. Not menacing, not
eerie, not wide-eyed.

SET (one continuous fabric workshop, same layout every time):
Dark, warm, low-key. A worn wooden workbench in the foreground with
thread spools in the six pride colours, scissors, a measuring tape,
pins and fabric scraps. A dress-form mannequin on the right. Stacked
black denim and rainbow-striped fabric rolls on shelves at left. Warm
string lights in the background. A small dark monitor on the bench
showing a terminal prompt. Vertical 9:16 frame.

GARMENT RULES (apparel is the hero):
The garment on the mannequin is BLANK black, front-on, centred, and
unwrinkled at the chest. Do NOT generate any print, text or logo on
it. Real print files are composited on afterwards, at the locked
height (print centre 0.65 of the way from collar to armpit).

MOOD:
Dry, sly, confident, deadpan with energy. FÆ is the presenter, not a
villain.

NEVER:
Invented text or logos, extra products, price tags, discount
language, a gendered FÆ, wide-eyed or staring or glowing eyes,
competitor-style styling.
```
Per-shot line, e.g.: `SHOT: FÆ gestures at the hoodie with the right hand, mannequin in the background. Motion: 6 s, slow push-in, FÆ nods once.`

## Rules
- Composite every print from the real print file. Never ship AI-rendered garment text (the 2026-12-05 test render's 404 tee typeface and sleeve wordmark did not match).
- Reference: use a frame from the approved 13.2 s 404 workshop reel (Maurice, 2026-12-06; frame at 0 s: full body, FÆ pointing at the mannequin) as the start frame and character reference for every clip. Never regenerate FÆ's face from words: the 2026-12-06 text description rendered a staring, scary face.
- Video prompts: FÆ glances at the camera once at most, then back at the garment. Dead-on eye contact reads as horror.
- Button-style eyes are close to the banned film references: keep the expression warm, review before paid use.
- Print placement or file changes need Maurice's OK in that session.

## Format 2 prompt: Compile the print (Rotation 1, 404 tee)
Start frame: the blank-tee still with the good FÆ face and the bench monitor showing a clean `> _` cursor. Flow mode: Frames to Video, frame attached in the prompt bar (check the thumbnail shows). Length: 8 s, 9:16, audio off.

Flow prompt (motion only, camera LOCKED so the print composite stays aligned):
```
The doll in the start frame turns its head toward the small monitor, points a glove at it, then glances at the camera once with a small sly nod, then points at the black tee on the mannequin. Locked camera, no zoom, no push-in. String lights twinkle, the cursor on the monitor blinks. Keep the doll, the monitor, the tee and the shop exactly as in the frame. The tee stays plain black with no print. No new objects, no added text, no music, no speech.
```

Post timeline (all text and the print are composited, never generated):
- 0 to 1.5 s: cursor blinks, FÆ points at the monitor.
- 1.5 to 2.5 s: type on the monitor: `> compile 404_tee`
- 2.5 to 5 s: progress bar fills on the monitor, 0 to 100%.
- 5 to 6 s: real 404 print wipes onto the tee left to right (bar last), 2-frame glitch. Reuse the v2 reel's print placement.
- 6 to 7 s: hold, overlay `status: served`.
- 7 to 10 s: end card, real Shopify product photo, exact live title (`FÆBRIQ '404: Straight Not Found' Tee`), `USD 32`, `S to 3XL`, faebriq.com, `Join the list at faebriq.com` while checkout is paused. No "shop now", no launch date. Re-check title and price in live Shopify the day it posts.

Caption: `Compiled. 404: Straight Not Found. USD 32, S to 3XL, same price every size. Join the list: faebriq.com`

## Format 2 prompt: Compile the print (404 tee, Google Flow)
Start frame (Frames to Video, attached in the prompt bar): the blank-tee still with the good FÆ face and the small monitor showing `> _` (Blank-tee_still_v3). 9:16, 8 s, audio off.

Flow prompt (motion only; Veo does not know the name FÆ):
```
The doll in the start frame glances once at the small monitor on the bench, then looks back at the black tee on the mannequin and points at it with the right glove. The cursor on the monitor keeps blinking. Slow push-in toward the tee. String lights twinkle. Keep the doll, the garment, the monitor and the shop exactly as in the frame. The tee stays blank: no print, no text, no logo. No new objects, no music, no speech.
```

Post (all composited, nothing AI-generated):
- 0 to 1 s: cursor blinks. 1 s overlay: `> compile 404_tee`
- 2 to 5 s: six-block pride bar fills left to right as a progress bar, line `[######----] 60%`
- 5 s: the real 404 print wipes onto the tee in time with the bar (locked height 0.65, full-width bar, small FÆBRIQ wordmark on the sleeve only), overlay `status: served`
- 5 to 8 s: hold on the tee
- End card, 3 s: real Shopify product photo, wordmark, exact product name, USD 32, S to 3XL, `Join the list at faebriq.com` (no "shop now" while checkout is paused, no date)
- Caption: `Straight not found. The tee is found. USD 32, S to 3XL, same price every size.` Price must match live Shopify the day it posts.

Checks: blank tee has no generated text; face matches the reference reel; one glance at the monitor, no stare at camera; monitor shows only the cursor (screen text is composited); audio discarded.
