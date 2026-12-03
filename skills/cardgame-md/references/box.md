# The tuck box

`render` writes `<game>-box.html`: one sheet with a tuck box net for the whole deck.

## The size

All sizes are inside sizes, in millimetres.

```
width   W = card width  + 2
height  H = card height + 2
depth   D = card count × card thickness + 2, rounded up to the next 0.5
tuck    T = 0.8 × D, kept between 12 and 22
glue    G = 9
```

The card count includes every copy (`quantity`). The card thickness is 0.32 mm by default, which suits card stock around 300 g/m². Set `"box": { "thickness": 0.6 }` for cards in sleeves. The bar at the top of the page shows the sum for your deck, for example:

> Depth = 54 cards × 0.32 mm + 2 mm = 19.28 mm, rounded up to 19.5 mm.

## The net

Left to right: back W, side D, front W, side D, glue flap G. Top to bottom: tuck flap T, lid D, body H, bottom D. The front has a thumb notch. The net prints portrait when it fits, else landscape. When it does not fit the paper at all, `validate` warns and the page says so: print on A3 or split the deck into two boxes.

## Make it

1. Print one-sided at 100% on card stock.
2. Cut the solid lines.
3. Fold every dashed line, all the same way.
4. Glue the side flap to the inside of the back panel.
5. Fold in the bottom dust flaps, then the hatched bottom flap; glue the bottom panel over it.
6. Put the cards in, fold the dust flaps, and tuck the lid into the front.
