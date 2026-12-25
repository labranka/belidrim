# Бели Дрим · Beli Drim 2014 DOO

Static, mobile-first site for a family-owned carrier headquartered in Kraljevo. Customers choose pickup and delivery locations across Serbia and the region. Plain HTML, CSS and ES modules run on GitHub Pages at [belidrim.rs](https://belidrim.rs/). Pushing to `main` publishes the site. No application server or client framework is required.

## Work locally

Run `npm start` with Node.js and open [localhost:3000](http://127.0.0.1:3000/). The preview server supports the same extensionless paths as GitHub Pages. A basic Python file server only understands the filenames with the HTML extension.

Run `npm ci` once after checkout. After editing a page, CSS, JS, business details or translations, rebuild and test. Commit the generated HTML, including the language folders, `src/lang/`, `src/runtime/`, sitemap, public vCard and offline asset list with the sources.

```sh
npm run build
npm test
```

The build uses a pinned development copy of esbuild. Edit `src/js/` and `src/css/`. The build minifies both, splits calculator and offline modules on demand, and records the shared dependencies in each page for parallel loading. Bump `version` in `package.json` and the lockfile before releasing changes to JS or CSS. The entry points use the version in their URLs and the other modules use content hashes. GitHub Actions runs the tests on each push to main and pull request. Publishing still uses the existing GitHub Pages branch configuration.

## Pages

| URL | Purpose |
| --- | --- |
| `/` | Freight services, fleet highlights, tools and the interactive pallet preview at `#palete` |
| `/transport-robe` | Domestic and international freight, interactive checklist at `#priprema` and questions |
| `/prevoz-robe-iz-albanije` | Pickup in Albania, supplier checklist, pricing factors and editable four-pallet example |
| `/redovne-ture` | Regular business freight, pickup planner at `#plan` and repeat business enquiries |
| `/prevoz-paleta` | Pallet shipping, full truckloads at `#ceo-kamion` and calculator examples |
| `/kalkulator-tereta` | Mixed loads, volume, gross weight, loading metres and a printable layout |
| `/kalkulator-troskova` | Compare two trips, including empty kilometres, fuel, tolls and other costs |
| `/etikete-za-palete` | Number, preview, print and reprint package labels on A4 paper |
| `/konvertor-valuta` | Currency conversion for freight expenses |
| `/about-us` | Company |
| `/gallery` | Fleet photos, vehicle filters and a full-screen viewer |
| `/zaposlenje` | Driver applications |
| `/kontakt` | Business details, downloadable contact, map, enquiries and pickup worksheet |

The root `404.html` page stays out of the sitemap. Update the page registry in `scripts/seo-build.mjs` when adding an indexed page. Keep visible services and service areas consistent with the company's confirmed routes.

## Language and identity

- The [logo](src/img/logoBD.svg) keeps the original mountain and road artwork above the Cyrillic name in every language. Header, footer, icons and social previews use the same SVG.
- Maintain Latin Serbian and English in `src/js/translations.js`. The eight other translations and the shared route texts live in `src/js/locales/`. The build uses `src/js/serbian.js` to generate Serbian Cyrillic. Check proper nouns, digraphs, acronyms and units. User input stays in the original script.
- Edit the HTML structure in the root files and add translation keys to the dictionaries. Run `npm run build` to generate 13 public pages for each of the eleven variants. The ten generated folders are `sr-cyrl/`, `sq/`, `mk/`, `hr/`, `sl/`, `en/`, `de/`, `fr/`, `it/` and `es/`. Keep the original root URLs for Serbian Latin and as default entry points. The existing slugs apply in every language.
- Each of the 143 public URLs contains its own language, headings, metadata, canonical URL, reciprocal `hreflang` links and JSON-LD. Static text and navigation, including language links, work without JavaScript. The browser requests one dictionary from `src/lang/` and loads other languages on selection. A switch updates the URL in place, keeping the query, fragment and unsent form data.
- Automatic localization translates the first view and tab title while preserving the original HTML canonical, description, sharing tags and JSON-LD. The language menu explicitly switches those tags to the selected language. Page navigation copies them from the next document.
- Automatic English is limited to London, Dublin, the Isle of Man, Jersey, Guernsey, Gibraltar and Malta time zones. When device detection has no matching language, the unprefixed address keeps the original Serbian text. A saved language choice or a direct link such as `/en/` always works.
- The language menu in `src/js/layout.js` uses a native disclosure and links to the same page in each language. Keep the current selection and short code in sync in `src/js/i18n.js`. Check touch, Tab, arrow keys, Home, End, typing an initial and Escape when editing it. The first Escape closes the language list while the mobile navigation stays open.
- A prefixed URL such as `/sq/prevoz-robe-iz-albanije` opens that language. On unprefixed visits an explicit choice in `belidrim_lang` takes precedence over device detection. Only using the selector saves a preference. On automatic entry, `src/js/languages.js` maps Tirana to Albanian, Skopje to Macedonian, Zagreb to Croatian, Ljubljana to Slovenian, Berlin and Vienna to German, Paris to French, Rome to Italian, Madrid, the Canary Islands and Ceuta to Spanish, Belgrade to Serbian Cyrillic, Sarajevo and Podgorica to Serbian Latin. Other devices use the browser locale if supported, subject to the English rule above. GitHub Pages supplies no visitor country to this script. A device set to another time zone may give a different result. Detection uses neither GPS nor an external IP lookup.
- Confirm new routes and response languages with dispatch before making claims about availability. The language menu describes the website. The separate `contactPoint.availableLanguage` in `src/js/structured-data.js` describes customer service.
- [Manrope](https://fontsource.org/fonts/manrope/about) is self-hosted with its [OFL license](src/fonts/Manrope-LICENSE.txt). The Latin extension file contains the Serbian letters č, ć, đ, š and ž in both cases. The [homepage artwork notes](docs/hero.md) include the reference and prompt.

The magnifier opens a local search of pages, common questions and tools. Use Ctrl+/ or Cmd+/ outside form fields, then the arrow keys, Enter or Escape. Edit the aliases and deep links in `src/js/finder.js`. Both Serbian scripts, unaccented Latin and English work regardless of the page language. For example, `12 палета` opens the same editable example as `12 pallets`. The search string stays on the device.

## Transport tools and forms

### Cargo and dispatch

The seven confirmed service areas are Serbia, Kosovo, Montenegro, Bosnia and Herzegovina, Albania, North Macedonia and Bulgaria. Other locations are available by arrangement. Describe coverage in terms of locations and use `Place` for the individual areas in structured data. Update the homepage count, copy, search aliases, service metadata and tests together when coverage changes.

The business planner and the quote form use the same controls from `scripts/freight.mjs`. The current visit keeps a single draft in memory. Dates are requests only. Daily, weekly and selected weekday pickups show a four-week preview calculated from the requested start. Monthly and flexible pickups are agreed directly. No calendars are synced and no availability is published. A telephone number or email is sufficient to respond. Full page reloads and opening a second tab start a separate draft.

The first page can carry one of seven optional `utm_source` tags (`google_maps`, `linkedin`, `facebook`, `instagram`, `prevoznici`, `chatgpt.com`, `perplexity.ai`). A matching tag is sent as `Izvor` only with the freight enquiry. It does not record phone calls. The quote form does not read other parameters into the source, persist attribution or forward referrer URLs. Keep private plans and reports in the ignored `lokalno/` folder, outside the published files.

`src/js/shipment.js` accepts up to eight groups. Each group has a count, three measurements in centimetres and the gross weight of one unit in kilograms. Include the pallet and packaging. The homepage, search and calculator start from a 120 × 80 × 150 cm, 300 kg example. Replace the sample values before requesting a quote.

Loading metres use a reference width of 2.4 m. The 3D and top views try two arrangements on a 13.6 × 2.4 m floor. The drawing allows rotation and assumes no gaps or stacking. It caps the displayed height at 270 cm and skips drawings above 120 pieces. The totals always use actual inputs. The carrier needs to confirm vehicle fit, actual loading constraints and price. See [EPAL dimensions](https://www.epal-pallets.org/eu-en/load-carriers/overview) and the [DHL loading metre definition](https://www.dhl.com/content/dam/dhl/local/se/dhl-freight/documents/pdf/sv/se-freight-product-specific-terms-and-conditions-domestic-en.pdf#page=37).

Shared links, labels and enquiries carry one set of five numeric query parameters per group. These numbers can appear in history and server logs. The destination validates the complete set and recalculates totals. Do not put personal or route information into the query.

- Use the diagram toggle before printing a cargo sheet. Both views work with Print to PDF.
- Labels are for internal identification. The label page prints four per A4 portrait sheet and supports batches of 100 or a single numbered reprint. Turn off browser headers and footers. When opened from a load, the total is locked to the shipment. Edit the count in the load calculator to keep dimensions consistent.
- The pickup worksheet is available from the enquiry after entering a route, date, goods or a load. It copies only those fields. The contact fields and free-text message stay out of the worksheet. This is a planning aid. Confirm the booking directly with the carrier.
- Drafts, labels, checklists and calculations stay in page memory during soft navigation. A full reload starts a fresh session. A successful response clears the submitted enquiry if it still matches the current draft. Later edits survive a delayed response.

### Trip costs and currency

Enter the same currency for all charges. The RSD and EUR tabs each keep their own example prices and local edits. Changing tabs does not apply an exchange rate. The cost tool rounds individual charges to cents, shows costs per travelled and per loaded kilometre, and can transfer the total to the converter in memory. All example costs are illustrative.

The converter loads the [current NBS middle exchange rate list](https://webappcenter.nbs.rs/ExchangeRateWebApp/ExchangeRate/CurrentMiddleRate) directly. It validates the list date, positive quotes, currency codes and units, including 100 HUF per quote. If the official table is unavailable, the [Kurs API](https://kurs.resenje.org/doc/) fallback must match the effective weekday. The NBS list may carry over during bank holidays. Automatic results identify the actual source and date. The converter refreshes after 15 minutes or at the 08:00 Belgrade changeover, whichever comes first. Unavailable rates leave manual conversion enabled. Only the list is requested. Amounts and manual rates stay on the device.

Enter a thousand as 1000 or 1 000. A single comma or period is a decimal separator. Counts use digits only. Monetary calculations use integer ratios and half-up rounding to two decimal places. Currency swaps preserve the original manual rate and cross-currency conversions never use the rounded display rate. Run `npm test` for fixed examples, boundary conditions, all 64 currency pairs and 10,000 independent checks of trip costs.

Edit `src/js/site.config.js` for company details, map location and Web3Forms configuration. Review the structured street address and service area in `src/js/structured-data.js` when moving. Keep the public email and delivery mailbox verified. The embedded map loads only when the visitor opens the map section. The direct link also works without JavaScript. Automated testing should intercept both form endpoints to avoid sending test messages to staff.

## Working without a connection

The Save tools button appears on calculator pages in browsers with service worker and Cache Storage support on HTTPS or localhost. The first click downloads the public paths generated in `offline-assets.json` plus the current language dictionary. Offline visits reuse the base documents with that dictionary. After switching language, save the tools again while connected to replace the saved language. The build in `scripts/offline-pack.mjs` limits the uncompressed package to 80 files and 2 MB. Include new local dependencies in this manifest.

- `src/js/offline.js` installs `offline-worker.js` only on request. The worker uses the network first and falls back to public same-origin files on network failure. It never writes visitor input. Stored keys contain no query strings.
- Save a copy before leaving coverage. Refresh it from any tool after a release. An interrupted asset download keeps the last working package. Remove saved copy unregisters this worker and deletes its named cache. A browser can evict stored files.
- Live rates, maps, traffic sites and submissions need connectivity. The site does not queue or automatically resend messages. A draft can be copied while offline.

## Fleet gallery

Edit `scripts/gallery.mjs` to change the order, category tags, intrinsic dimensions and crop positions of the photos. Each identifier refers to an alt text in the language dictionaries. The gallery grid, category list and ImageGallery metadata use the same source. Keep JPEG, WebP and AVIF files for each photo. Run `npm run thumbnails` when adding photos and include the previews in the offline package.

Open a photo for its original framing, or start a slideshow for just the selected category. In the viewer, use the arrows, swipe or select a thumbnail. Home and End skip to the first and last photo. Select the magnifier to zoom and drag to pan. Escape closes the viewer. Plain image links work without JavaScript.

The link button copies the address of the open photo. A URL such as `/gallery#foto-kombi` opens the original frame and falls back to the corresponding tile without JavaScript. Keep the slug of each published photo stable when changing its position or categories.

## Navigation and images

Open `/#voznja` to preview the delivery in the shared footer. Its artwork and playback code load within 500 px of the viewport. The truck runs once across page changes. Select it for a closer look, select the pallet to return to the top, or use the replay button. Reduced motion shows the parked truck and pallet immediately.

Edit `src/img/actros.svg` for the truck, `src/js/delivery.html` for the scenery, `src/css/delivery.css` for placement and `src/js/delivery.js` for timing. The wheel radius and cab pivot use the truck's 960 × 276 coordinate system.

`src/js/navigation.js` owns soft navigation, history restoration and prefetch. It keeps up to 12 page responses and four responsive image sets. It skips speculative requests for queries, slow networks, hidden tabs and data saver. The open mobile menu fades over the new page. Other links crossfade in about 180 ms. Reduced motion skips the effects. Use `data-no-swap` for links that require a full load. Initialize each page module in `src/js/main.js` and clean up timers and external listeners on swaps.

Image processing is optional. To regenerate only the derived images, install the build tools temporarily with `npm install --no-save --no-package-lock sharp png-to-ico`, then use `npm run thumbnails`, `npm run crops`, `npm run icons` or `npm run og`. Run `npm run crops` after replacing photos used in the mobile headers, service cards, wide previews or grid. It preserves the gallery originals. The original `npm run optimize:images` also recompresses source JPEGs in place. Run that command only on fresh source photos.
