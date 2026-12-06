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
CHARACTER (match the attached FÆ reference image exactly; never redesign):
FÆ, a hand-stitched black denim doll with rainbow thread seams in
red, orange, yellow, green, blue and purple. Rounded head, two pointed
ears with frayed denim edges, grey metal-rimmed round eyes, a wide
stitched grin lined in rainbow thread, thick-cuffed hands. Same body
proportions in every shot. Gender-neutral: no gendered styling.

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
villain. Expression cheeky and warm, never menacing.

NEVER:
Invented text or logos, extra products, price tags, discount
language, a gendered FÆ, or competitor-style styling.
```
Per-shot line, e.g.: `SHOT: FÆ gestures at the hoodie with the right hand, mannequin in the background. Motion: 6 s, slow push-in, FÆ nods once.`

## Rules
- Composite every print from the real print file. Never ship AI-rendered garment text (the 2026-12-05 test render's 404 tee typeface and sleeve wordmark did not match).
- One FÆ reference image for every generation, to stop drift.
- Review the button-style eyes and grin before paid use: close to the banned film references; keep expression warm.
- Print placement or file changes need Maurice's OK in that session.
