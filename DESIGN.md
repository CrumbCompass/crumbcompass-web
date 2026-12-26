# Design: Bakery counter

The look of CRUMB. COMPASS on the web, one of two alternatives (the other is Open window, `feat/design-window`). Tokens live in `src/styles/core/variables.css`, shared classes in `src/styles/core/kit.css`.

**This design replaces the colours and fonts of the Morning Light brand guidelines (2026-12-10).** The logo and the name stay as they are; only the star in the symbol takes the raspberry. Choosing this design means changing the guidelines too.

## Idea

You stand at the glass counter and point at what you want. The homepage is one sentence and six trays; the one you point at opens and says who bakes it best. A pastry has one flat colour, and every page about that pastry wears it.

## Colour

| Token | Use |
|---|---|
| White | Page, panels, price tags |
| Cocoa | Text, buttons and the band behind a shop photo |
| Raspberry | Scores, links, button hover, the closing band |
| Butter | A list row under the pointer, button hover on dark colours |

| Pastry (`data-pastry`) | Colour | Text on it |
|---|---|---|
| Cardamom bun | pink `#F6B3C4` | cocoa |
| Kanelsnegl | butter `#FFD34F` | cocoa |
| Croissant | blue `#A9C7E8` | cocoa |
| Spandauer | red `#CF3A20` | white |
| Sourdough | green `#B7CF86` | cocoa |
| Rye bread | brown `#5A2D1C` | white |
| No picture yet | lilac `#CDBDEA` | cocoa |

A pastry's colour fills an area. It is never text, and never used for anything but that pastry. Dark mode turns the page to cocoa; the pastry colours stay the same.

## Type

Dela Gothic One for headings, names and scores. It has one weight, so never ask for bold. Familjen Grotesk for everything else. An average has one decimal; the score one person gave is a whole number.

## Building blocks

- **PastryCounter**: the image accordion from the UI guidelines. Pointing, tabbing or tapping opens a tray.
- **PageHead**: with `art`, a full band in the pastry's colour with a big cut-out. Lists of bakeries get a shop photo on cocoa. A bakery or pastry without a picture is lilac with the brand star. Otherwise a plain title on the page.
- **AuthPage**: title and form together, with a raspberry panel beside them on a wide screen.
- **Price tag**: a white tag for a score on a colour.
- **Row list**: picture, name, and the score at the end like a price. A row turns butter yellow under the pointer.
- **Trays** (`/product-categories`): one coloured tray per kind. A kind without a picture shows the brand star, never some other pastry.
- **Score**: a number out of 10, or "Not rated yet". Never 0.0, never stars.

## Layout

Everything uses the full width of the screen and starts at the same left edge. From 1800px the neighbourhoods stand beside the bakery list. Headings are left aligned. Corners are 10 to 14px. On phones the trays stack.

## Motion

A tray opens in 380 ms and its pastry tilts. Buttons press to 0.97. Everything else is a state change under 300 ms, and nothing moves with reduced motion switched on.

## Words

Short and plain, with a bit of the queue in it. Say what happened and what to do next.

## Not here

Icon cards, gradients, glass, emoji, small capital labels above headings, side stripes, star ratings, invented reviews.
