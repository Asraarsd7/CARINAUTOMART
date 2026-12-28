# Second-stage redesign

What was wrong, what changed and what is still open. Prices, products, orders, payments, enquiries and the database code were not changed.

## Why search failed on iPad

Two faults, both in how the panel was sized. They were measured in WebKitGTK 2.52, which shares its layout engine with Safari, and in Chromium at iPad sizes.

1. **The panel had no height.** From 640px up, the dialog's height was automatic and the box inside it was `height: 100%`. Safari's engine resolves that to 0. The page dimmed, the field took the focus and the results loaded, but everything sat in a strip 0px tall. Chrome falls back to the height of the contents, so the fault never showed there. The live site was checked in the same engine on 28 December 2026: 7 results loaded into a panel 0px tall. Phones were fine because their panel had a fixed height. "Your car" had the same fault.
2. **The keyboard hid the results.** The panel was sized in `vh`, which does not shrink when the iPad's keyboard opens. With a 400px keyboard in landscape, the last 4 rows, "See all results" included, could not be reached even by scrolling.

The Shop menu also opened only on hover, so a landscape iPad had no way to open it.

**The fix** is in `src/components/dialog.tsx` and the end of `src/app/globals.css`, and covers every dialog on the site:

- The dialog itself is the flex container. Nothing inside relies on a percentage height.
- Heights come from `window.visualViewport`, the part of the screen the keyboard leaves free.
- Search fills that area at every size. The field stays at the top and only the results scroll. It has a Search button, a loading message and a message for when suggestions fail.
- The Shop menu opens on a press, with finger, mouse or keyboard.

## What had been carried over from the previous site

A row of category tiles under the headline, yellow bands and buttons, heavy sans headings, the award strip, the Google review block led by the same review, four branch cards, and a black footer with a headline and a WhatsApp and Call pair above four columns of links. All of it is gone.

## The new direction

| | |
|---|---|
| **Idea** | The showroom is the page. The real front on Wyra Road is cut out of its sky and stands on a graphite ground, with the headline on its skyline. |
| **Colour** | Graphite `#1e2123` from the building, ivory `#f4f3ed` for the page, bone `#e7e5dc` behind products. The sign's yellow only marks things: the cart count, the current page, "open now". |
| **Type** | Besley, a Clarendon, for headlines. Special Gothic for everything else. Both are open licence and served from the site. |
| **Layout** | Ruled lists and large photographs in place of cards. Corners are square. The only motion is a short fade when a panel opens. |
| **Photographs** | The shop's own building and customers' cars, and the listed product photos. Nothing generated. |

Tablets now get their own layouts: a two-column product page from 768px, and the full navigation from 1024px.

## Tests added

- `tests/e2e/search.spec.ts`: focus, touch, stacking, results above the keyboard, scrolling, closing and submitting, on five iPad sizes, a phone and a desktop.
- `tests/e2e/navigation.spec.ts`: every way in, by touch, at 320, 375, 390, 768, 820, 1024, 1280 and 1440px.
- `tests/webkit`: opens the dialogs in Safari's engine. Run it on Linux with `apt install webkit2gtk-driver xvfb`, then `npm run test:webkit` while the site is running.

The browser tests stand in for the keyboard by shrinking the visual viewport, which is what iPadOS does.

## Still open

1. **Try it on a real iPad.** The engine was tested, but iPadOS and its on-screen keyboard cannot run on a Linux machine. Check search in portrait and landscape before launch.
2. **New photography.** The largest photo of the shop is 1331px wide, so it is slightly soft on big screens. A 3000px photo of the front, taken straight on, would lift the home page most. Photos of finished jobs in the bays come second.
3. **Product pictures from suppliers.** Some, such as the CARMORE covers, are posters with text on them. They are shown whole so the car's name stays readable. Plain photos would suit the pages better.
4. **Customer quotes** are shown as written, spelling included. Choose which one leads under Shop details in the admin.
5. Everything under "Before launch" in the [handover notes](HANDOVER.md).
