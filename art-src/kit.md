# Card art style kit (cube-creature style, 500x800 portrait)

Reference implementations: `DOC260706_05_cow_A.svg` (creature), `DOC2607061_01_apple_A.svg` (object), `_template.svg` (skeleton; copy its `<defs>`, background, shadow verbatim).
Render: `art-src/render.sh <base> [<base>...]` -> `images/<base>_A.png/_B.png`, **500x800 1x**, PIL-quantized to 128 colours (~150KB each; 2x was 1.4MB because of grain). Needs Chrome + python3 PIL.

## Rules
- Canvas `viewBox="0 0 500 800"`. Subject centred, ~70% width (350px), ground line at y~650 (shadow cy = ground+4). Subject sits slightly below centre; keep >=60px margin.
- Ink `#3A2E2A`, `stroke-width="7"`, `stroke-linecap/linejoin="round"`, set once on `<g id="subject">`. Thin details (smile, leaf vein) 5.
- Flat fills only. Palette: orange #F08A3C, teal #4E9C95, red #E5533D, yellow #F2C14E, blue #4F86C6, green #6CBF84, purple #9B7BD0, gold #E8A33A, pink #F28C8C, cream #F3DDA6, khaki #C9A274, paper #FFFBF1, grey #DCE1E3.
- Darker lower band: `<rect fill="#3A2E2A" opacity="0.09">` clipped to the body (creature: bottom ~24% of height; objects: bottom ~25%).
- Wobble: filter `#wob` (feTurbulence 0.018 / 2 octaves + displacement scale 2.2) applied ONLY on `<g id="subject">`, not on background/shadow.
- Background: `#FFFBF1` rect + grain rect `filter="url(#grain)" opacity="0.09"` (higher opacity gets dirty and bloats PNG).
- Shadow: `<ellipse rx≈0.55*width ry=13 fill="#3A2E2A" opacity="0.13">`.
- Highlight: white-ish (`#FFFBF1`, opacity 0.8) round-capped arc at top-left, following the body curve, stroke 7 (objects 14).

## Creature (living things)
- Body: TALL rounded rect, e.g. `x=135 y=270 w=230 h=340 rx=90` (h ≈ 1.4-1.5 × w; body bottom = ground-40). Fill colour + ink outline drawn on a second stroke-only `<rect>` after clipped parts.
- Legs: two ink lines 36px long at x = centre ± 0.22w, from body bottom down; feet = ink ellipse rx12 ry6 offset +6px right.
- Arms: thin ink path from side at ~y body-mid, curving out/down ~70px, hand = circle r9 body-colour fill with ink outline.
- Eyes: ink ellipses rx8.5 ry9.5 at centre ± 0.19w, ~y top+80; catchlight circle r2.6 `#FFFBF1` opacity .9 at (-3,-3.5). Smile: `Q` arc ~24px wide, stroke 5, ~30px below eyes. Blush: pink ellipse rx13 ry8 opacity .45 at eye x ± 24 outward, ~y eyes+28.
- Species cues: ears (ellipse behind body), horns, muzzle, spots (clip to body with `clipPath`), tail — all behind body unless face parts. Parts behind body are drawn before it.
- Draw order: tail, ears, horns, legs, body fill, clipped spots + band, body outline, highlight, muzzle/face, arms, difference item.

## Object (no face)
Flat fill + ink outline (7) + band + top-left highlight (arc stroke 14). Behind parts (stem) before body.

## Choosing the difference
- ONE change only: add or remove one element, recolour a large part, or move one thing. B = copy of A with only that change; mark it with `<!--DIFF-->` in A, `<!-- DIFF: ... -->` in B.
- Size: >= ~60x40px at 500px width (must read at 100px card width). Avoid tiny items, avoid redrawing everything.
- High-contrast colour vs. host (red on cream, green on red). Keep it inside the silhouette area, not near the card edge.
- Prefer "add an accessory" (bow, hat, leaf, flower) — cleanest. Record in `differences.md`.

## Template
See `_template.svg`.
