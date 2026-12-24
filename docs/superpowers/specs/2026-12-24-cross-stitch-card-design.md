# Cross-stitch Christmas card: design

A one-page digital Christmas card for one person, opened from a link, most likely on a phone.
The feeling to aim for: someone sat down and stitched this for you.

![Mockup](cross-stitch-mockup.png)

## What the person sees

1. **Bloom (about 6 s).** Dark green cloth. Stems grow from the bottom, then tulips and lilies open.
   Each new part appears first as pattern symbols, then turns into coloured thread.
2. **Merry Christmas (about 4 s).** The flowers in the middle unstitch. The greeting is stitched in gold,
   left to right, while stitched snow falls.
3. **The card.** A closed card with stitched flowers on its cover rises into view.
   Below it: "Tap the card to open it".
4. **Opening (about 1.4 s).** The cover swings open on its left edge, in 3D.
5. **The letter.** Pale paper, normal readable text, stitched flowers in the corner. Long letters scroll.
   A "Watch again" button follows the letter.

Tapping during steps 1 and 2 skips to the card.

## Decided by the card's owner

- Flowers are tulips and lilies. The order is intro, card, opening animation, letter.
- Cross-stitch style. Front end only, hosted on GitHub Pages.
- The owner types the name and the letter into the code.

## Decided by the builder (easy to change)

- The name and letter live alone in `letter.js`; nothing else needs editing.
- Plain HTML, CSS and JavaScript, with no build step. Double-clicking `index.html` also works.
- Fonts are stored in the repo: Jersey 10 (greeting, "Dear ...") and Bitter (letter).
- No music. Phones block sound until a tap, and it was not asked for.
- With "reduce motion" switched on, finished pictures fade in instead of animating.
- The page asks search engines not to list it. It is still public to anyone with the link.

## Colours

Cloth `#1f5144`, paper `#dfe9e4`, ink `#163c33`, gold `#f2bf45`, tulip `#d63c48`, lily `#f9f7ee`.
The full 14-thread palette is `TH` in `cross-stitch-prototype.js`.

## Approaches considered

- **Live stitch grid on canvas (chosen).** Draw the flowers at each moment of opening and convert them to
  stitches. Real blooming, sharp at any size, small download.
- **Pre-made video.** Simplest to play, but heavy, blurry on some screens, and hard to change.
- **One page element per stitch.** Simple code, but 14,000 or more elements would stutter on phones.

## Not included

Music, several recipients, a password, or an in-page letter editor.
