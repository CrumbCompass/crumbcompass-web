# Design: Open window

The look of CRUMB. COMPASS on the web, one of two alternatives (the other is Bakery counter, `feat/design-counter`). Tokens live in `src/styles/core/variables.css`, shared classes in `src/styles/core/kit.css`.

## Idea

You walk past bakery windows in the morning and stop at the one that has what you want. The homepage has a search field and five windows; one is always open and shows who does it best. The same windows return at the top of the lists and pastry pages and as the street of pastries. Forms have no picture, and a bakery without a scored pastry gets ten score buttons instead of a photo that isn't theirs.

The colours, fonts and logo are the Morning Light brand guidelines (2026-12-10), unchanged.

## Colour

| Token | Use |
|---|---|
| Wheat | Page, header and page heads |
| Glow | Panels, fields and quiet bands |
| Saffron | Buttons, the chosen filter, scores on photos |
| Crust | Links and scores on wheat |
| Olive | Muted text, a shade darker than the guideline so it also reads on Glow |
| Char | Text and footer |

Saffron is never text on wheat, and nothing white stands on saffron. Dark mode is the espresso variant from the guidelines. Photo windows and the footer are dark in both themes (`.on-night`).

## Type

Petrona 600 for headings and scores, with one italic phrase in the two homepage headings. Figtree for everything else. Scores use lining figures. An average has one decimal; the score one person gave is a whole number.

## Building blocks

- **HomeWindows**: the image accordion from the UI guidelines. Pointing, tabbing or tapping opens a window. The order inside comes from real scores: pastry scores, or the bakery's score for atmosphere, price or location.
- **PhotoWindow**: one photo in a frame with a dark lower part for text. Without a photo of that kind it shows the brand star, never some other pastry.
- **PageHead**: title on the page, the open window and the next two beside it (above it on a phone).
- **BakeryBrowser**: the bakery list with neighbourhood, lowest score and sort beside it. The filters live in the URL.
- **ScorePicks**: ten buttons that open the review dialog with the score filled in.
- **Score**: a number out of 10, or "Not rated yet". Never 0.0, never stars.
- **Row list**: ruled rows for rankings, reviews and results, not a grid of cards.

## Layout

A `.wrap` of 1340px. Headings are left aligned. On phones the windows stack and filters sit above what they change.

## Motion

A window opens in 380 ms. Buttons press to 0.97. Everything else is a state change under 300 ms, and nothing moves with reduced motion switched on.

## Words

Short, plain English. Say what happened and what to do next. An empty window asks a question that only a visitor can answer.

## Not here

Icon cards, gradient text, glass, emoji, small capital labels above headings, side stripes, star ratings, invented text or reviews.
