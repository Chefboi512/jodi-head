# Jodi Head Guitar Wear

Website for Jodi Head's handmade guitar straps. Plain HTML, CSS and JavaScript, with nothing to install or build.

## See it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it online with Cloudflare Pages

Connect this repo, leave the build command empty, and set the output folder to `/`.

## Change a strap or a price

Every strap is one line in `js/straps.js`. To set a price, put it between the quotes: `price: "$120"`. To add a strap, copy a line, change it, and put its photos in `img/` (upright, 800 x 1000).

## Where things are

| File | Page |
| --- | --- |
| `index.html` | Home |
| `shop.html` | All straps, with filters |
| `strap.html` | One strap, filled in from `js/straps.js` |
| `artists.html`, `custom.html`, `rj.html`, `press.html`, `contact.html`, `bag.html` | The other pages |
| `css/site.css` | Colors, type and layout |
| `js/site.js` | Menu, filters, bag and form |

The menu and footer are repeated in each page, so change them in every HTML file.

## Before launch

- Prices are empty and show as "Price to come".
- Checkout and the custom strap form are previews. They don't charge or send anything.
- Some product photos come from stores and Levy's, and the musician photos need clearing. Get permission or replace them.
- Search engines are told to skip the site. Remove the `<meta name="robots" content="noindex">` line from each page when it's ready.
