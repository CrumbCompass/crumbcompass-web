# Design: Kaffebordet

The look of CRUMB. COMPASS on the web. Tokens live in `src/styles/core/variables.css`, shared classes in `src/styles/core/kit.css`.

## Idea

A Danish coffee table: blue-and-white porcelain with one pastry on it. The rim of the plate is a compass rose. The site answers one question, "who bakes the best one?", so the score belongs to the pastry first and the bakery second.

The direction came from a round of three prototypes (blue plate, counter, street). The blue plate was the recommended one and is built here; the owner's final choice is still open.

## Colour

| Token | Use |
|---|---|
| Cobalt | Header, page heads, links, scores on light surfaces |
| Porcelain | Page background |
| Custard | Buttons, and the answer in a cobalt page head |
| Ink | Text, footer |
| Tint | Quiet bands and summaries |

Custard is never text on a light surface. The pastry photos bring all other warm colours. Dark mode swaps page, panel, ink and link colours; the cobalt bands stay the same.

## Type

Young Serif for headings and scores. It has one weight, so never ask for bold. Schibsted Grotesk for everything else. Scores use lining figures. An average has one decimal; the score one person gave is a whole number.

## Building blocks

- **PageHead**: every inner page starts with it. A plate may be cropped by its right edge.
- **Plate**: decoration. Its rim text must also exist as real text on the page. It never names a bakery, because the photo shows a kind of pastry and not that bakery's own.
- **Score**: a number out of 10, or "Not rated yet". Never 0.0, never stars.
- **Row list**: ruled rows for rankings, reviews and results. Use rows, not a grid of cards.
- **PastryArt**: a cut-out when we have the right kind, otherwise the brand star.

## Layout

Full-width bands with a `.wrap` inside, 1240px wide. Headings are left aligned. On phones, a control sits directly above what it changes.

## Motion

Buttons press to 0.97. The plate turns once when the pastry changes. Everything else is a state change under 300 ms, and nothing moves with reduced motion switched on.

## Words

Short, plain English. Say what happened and what to do next. An empty page invites someone to be the first.

## Not here

Icon cards, gradients, glass, emoji, small capital labels above headings, side stripes, star ratings, invented text or reviews.
