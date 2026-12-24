# Christmas card

A cross-stitch Christmas card for the web. Tulips and lilies bloom, "Merry Christmas" is sewn in, then a card arrives and opens to your letter.

## Write your letter

Edit [`letter.js`](letter.js). It holds the name, the letter, the closing line and your name, and nothing else needs changing.

To preview it, download the project and double-click `index.html`.

## Put it online with GitHub Pages

1. Get the finished card onto the `main` branch.
2. On the free GitHub plan, make the repository public: Settings, General, Danger Zone, Change visibility.
3. Go to Settings, Pages. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. After a minute or two, the same page shows the link to share.

Anyone who has the link can read the letter. If the repository is public, anyone can find the letter there too, including older versions of it. The page asks search engines not to list it.

## How it is made

Plain HTML, CSS and JavaScript, with nothing to install or build.

| File | What it does |
|---|---|
| `js/flowers.js` | The shapes of the flowers as they grow and open |
| `js/stitch.js` | Turns drawings into stitches |
| `js/scenes.js` | Where flowers grow, the greeting, the snow |
| `js/main.js` | Runs the scenes and fills in the letter |
| `css/card.css` | The card, how it opens, and the letter page |

The tests need Node 22 and Playwright:

```bash
node --test "tests/*.test.js"
```

The fonts are Jersey 10 and Bitter, both under the SIL Open Font License (see `fonts/`).
