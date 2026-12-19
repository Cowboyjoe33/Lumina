# How to add Glow Match gardens

Gardens live in `www/levels.js`, in the list `window.LUMINA_LEVELS`. Garden 1 is the first object. Add new gardens at the **end**. Do not reorder or delete gardens 1–22. Saved progress on this phone uses those numbers.

Each garden is one object:

| Field | Required | Meaning |
| --- | --- | --- |
| `name` | yes | Short garden name. |
| `moves` | yes | Moves the player gets. |
| `score` | yes | Score needed to clear the garden. |
| `s2`, `s3` | yes | Scores for 2 stars and 3 stars. 1 star is any clear. |
| `colors` | yes | How many stone colors, from 3 to 6. |
| `collect` | no | Extra goal. `[{ color: 0, n: 12 }]` means collect 12 Ember. Colors: 0 Ember, 1 Sun, 2 Leaf, 3 Tide, 4 Dusk, 5 Bloom. |
| `jelly` | no | Puddles under stones. They clear when you match on them. |
| `ice` | no | Frost on a stone. A nearby match, or a special, melts one layer. |
| `slate` | no | A rock that does not fall. A nearby match, or a special, cracks one layer. Darker slate (`layers: 2`) takes two hits. Clearing it is part of the goal. |
| `buds` | no | A closed bud. A nearby match, or a special, opens it and a new stone grows there. Opening every bud is part of the goal. |
| `puffs` | no | A seed puff in a cell. It falls with the stones. A nearby match, or a special, clears one layer. A darker puff (`layers: 2`) takes two hits. Clearing every puff is part of the goal. Puffs are not placed on holes, slate, or buds. |
| `wicks` | no | A wick in a cell. It does not fall. A nearby match, or a special, burns the whole connected wick one layer. Connected means sharing a side, not a corner. A darker wick (`layers: 2`) takes two burns. Clearing every wick is part of the goal. Wicks are not placed on holes, slate, buds, or puffs. |
| `reeds` | no | A reed in a cell. It does not fall. A match in the cell directly above it or directly below it cuts one layer. A match beside it, on the left or right, does nothing. A special that hits the reed cuts one layer. A darker reed (`layers: 2`) takes two cuts. Clearing every reed is part of the goal. Reeds are not placed on holes, slate, buds, puffs, or wicks. |
| `bells` | no | A bell in a cell. It does not fall. The bell shows one stone color. A match of that color in a cell that shares a side with the bell rings one layer. A match of any other color does nothing, even beside the bell. A special that hits the bell rings one layer, whatever color it shows. A darker bell (`layers: 2`) takes two rings. Clearing every bell is part of the goal. Bells are not placed on holes, slate, buds, puffs, wicks, or reeds. |
| `roots` | no | A root in a cell. It does not fall. The root shows one stone color. A match of that color in a cell that touches the root only at a corner pulls one layer. A match that shares a side does nothing, and a match of any other color does nothing. A special that hits the root pulls one layer, whatever color it shows. A darker root (`layers: 2`) takes two pulls. Clearing every root is part of the goal. Roots are not placed on holes, slate, buds, puffs, wicks, reeds, or bells. |
| `lanterns` | no | A lantern in a cell. It does not fall. The lantern shows one stone color. A match of that color in the same row or the same column lights one layer, even if the match is not beside the lantern. A match of any other color does nothing. A special that hits the lantern lights one layer, whatever color it shows. A darker lantern (`layers: 2`) takes two lights. Clearing every lantern is part of the goal. Lanterns are not placed on holes, slate, buds, puffs, wicks, reeds, bells, or roots. |
| `mirrors` | no | A mirror in a cell. It does not fall. The mirror shows one stone color. A matched stone of that color exactly two steps away, in the same row or the same column, shines one layer. A stone one step away does nothing, and a stone three or more steps away does nothing. A match of any other color does nothing. A special that hits the mirror shines one layer, whatever color it shows. A darker mirror (`layers: 2`) takes two shines. Clearing every mirror is part of the goal. Mirrors are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, or lanterns. |
| `crickets` | no | A cricket in a cell. It does not fall. The cricket shows one stone color. A matched stone of that color a hop away chirps one layer. A hop is two steps one way and one step to the side. A match in a straight line does nothing, and a match of any other color does nothing. A special that hits the cricket chirps one layer, whatever color it shows. A darker cricket (`layers: 2`) takes two chirps. Clearing every cricket is part of the goal. Crickets are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, or mirrors. |
| `moths` | no | A moth in a cell. It does not fall. The moth shows one stone color. A matched stone of that color exactly two steps away on a slant flutters one layer. A slant is two steps one way and two steps to the side. A match in a straight line does nothing, and a match one step away on the slant does nothing. A match of any other color does nothing. A special that hits the moth flutters one layer, whatever color it shows. A darker moth (`layers: 2`) takes two flutters. Clearing every moth is part of the goal. Moths are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, or crickets. |
| `owls` | no | An owl in a cell. It does not fall. The owl shows one stone color. A matched stone of that color exactly three steps away, in the same row or the same column, hoots one layer. A stone one or two steps away does nothing, and a stone four or more steps away does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the owl hoots one layer, whatever color it shows. A darker owl (`layers: 2`) takes two hoots. Clearing every owl is part of the goal. Owls are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, or moths. |
| `hares` | no | A hare in a cell. It does not fall. The hare shows one stone color. A matched stone of that color a long leap away bounds one layer. A long leap is three steps one way and one step to the side. A straight line does nothing, and a short hop (two steps and one to the side) does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the hare bounds one layer, whatever color it shows. A darker hare (`layers: 2`) takes two bounds. Clearing every hare is part of the goal. Hares are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, or owls. |
| `foxes` | no | A fox in a cell. It does not fall. The fox shows one stone color. A matched stone of that color a prowl away slinks one layer. A prowl is three steps one way and two steps to the side. A straight line does nothing, and a long leap (three steps and one to the side) does nothing. A short hop does nothing, and a slant does nothing. A match of any other color does nothing. A special that hits the fox slinks one layer, whatever color it shows. A darker fox (`layers: 2`) takes two slinks. Clearing every fox is part of the goal. Foxes are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, or hares. |
| `deer` | no | A deer in a cell. It does not fall. The deer shows one stone color. A matched stone of that color a long slant away springs one layer. A long slant is three steps one way and three steps to the side. A straight line does nothing, and a prowl (three steps and two to the side) does nothing. A short slant does nothing, and a long leap does nothing. A match of any other color does nothing. A special that hits the deer springs one layer, whatever color it shows. A darker deer (`layers: 2`) takes two springs. Clearing every deer is part of the goal. Deer are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, or foxes. |
| `holes` | no | Cells that are not part of the board. Stones fall through them. This is how a garden gets a shape. |

`jelly`, `ice`, `slate`, `buds`, `puffs`, `wicks`, `reeds`, `bells`, `roots`, `lanterns`, `mirrors`, `crickets`, `moths`, `owls`, `hares`, `foxes`, `deer`, and `holes` use a `kind`:

- `bottom` with `rows` — that many rows along the bottom.
- `checker` with `from` — a checker pattern from that row down.
- `frame` — the outer edge.
- `cross` with `row` and `col`.
- `columns` with `cols`, for example `[1, 6]`.
- `corners` — the four corner cells.
- `box` with `r0`, `r1`, `c0`, `c1` — a rectangle. Rows and columns are 0 through 7.
- `boxes` with `boxes` — several rectangles, each with `r0`, `r1`, `c0`, `c1`.
- `scatter` with `count` — a fixed sprinkle of cells. The sprinkle does not change between plays.
- `narrow` — the left and right columns are missing. Holes only.
- `diamond` — a diamond play area. Holes only.
- `plus` — the four corner blocks are missing. Holes only.
- `center` — the middle four cells are missing. Holes only.

`layers` is 1 or 2. Puffs use layers. Wicks use layers. Reeds use layers. Bells use layers. Roots use layers. Lanterns use layers. Mirrors use layers. Crickets use layers. Moths use layers. Owls use layers. Hares use layers. Foxes use layers. Deer use layers. Buds do not use layers. Holes do not use layers.

The first time a player reaches a garden that uses a challenge they have not seen, the game shows a small pop-up before play. It has a title, a picture, one or two plain sentences, and a Got it button. The phone remembers that challenge. Stars and unlocked gardens stay in the same save as before. Beating garden 22 opens garden 23. It does not wipe gardens 1–22.

These challenges already have a pop-up: color goals (`collect`), puddles (`jelly`), frost (`ice`), gaps (`holes`), slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, and deer. The words live in `MECHANIC_INTROS` in `www/index.html`. The game decides what to show by looking at the fields on the garden. You do not list gardens by hand.

## When you add a new obstacle

If a new garden uses a **new** top-level field (a new obstacle or a new goal), add one entry to `MECHANIC_INTROS` in `www/index.html` in the same change. Future batches only need that one entry. Do not rename an existing `key`. Players who already tapped Got it for that key will not see it again.

```javascript
{
  key: 'vines',
  title: 'Vines',
  lines: [
    'One or two short sentences about what this is.',
    'One sentence about what the player should do.'
  ],
  draw: (ctx, x, y) => { /* a small picture, using the draw helpers already in index.html */ }
}
```

`key` must be the field name on the garden, such as `vines: { kind: 'box', ... }`. `lines` is one or two sentences a kid or an adult can read. `draw` paints the picture in the pop-up. Basic garden fields do not need an entry: `name`, `moves`, `score`, `s2`, `s3`, and `colors`.

The page self-test fails if a garden has any other field that is missing from `MECHANIC_INTROS`. A note in this file is not enough. Players see the pop-up, not this file.

## Rewards

Milestones, trophies, and daily goals are not fields on a garden. They follow how many gardens a player has cleared, and which obstacle fields those gardens use. A normal new garden does not need a reward entry. The blooms every 5, 10, and 20 gardens grow by themselves when the list of gardens gets longer.

If you add a new obstacle field, add one trophy to the `TROPHIES` list in `www/index.html`, in the same change as the pop-up entry. That lets the Trophy Room mark the first time a player clears a garden with that obstacle.

## Check that a garden can be beaten

From the project folder, with Node installed:

```bash
node tools/solve-levels.mjs
```

The tool plays every garden several times with the same greedy hint the game offers. You can check a slice with `node tools/solve-levels.mjs 12 23 30` (attempts, first garden, last garden). A garden with a win rate of 0 needs more moves or an easier goal. Harder gardens should win less often than early ones, and none should be impossible.

The tool needs the `puppeteer-core` package and Chrome. If Chrome is not on the default path, set `CHROME` to the browser program.

A 12-play check of gardens 1–52 found every one beatable. In that check the gardens 23–52 won at least 9 of 12 tries. Night Buds and Garden Wall were the tightest of that set, at 9 of 12. A later 12-play check of gardens 53–77 also found every one beatable. Those gardens won at least 10 of 12. Bud Shelf and High Drift were the tightest of that set, at 10 of 12. A 12-play check of gardens 78–102 also found every one beatable. Those gardens won at least 9 of 12. Night Wick was the tightest of that set, at 9 of 12. Dew Wick, Quiet Wick, Bloom Wick, and High Wick won 11 of 12. A 12-play check of gardens 103–127 also found every one beatable. Those gardens won at least 11 of 12. Leaf Reed, Reed Corners, Bloom Reed, and Night Reed were the tightest of that set, at 11 of 12. A 12-play check of gardens 128–152 also found every one beatable. Those gardens won at least 9 of 12. Narrow Bell and Ember Bell were the tightest of that set, at 9 of 12. Bloom Bell won 10 of 12. Leaf Bell, Dew Bell, Plus Bell, and Quiet Bell won 11 of 12. A 12-play check of gardens 153–177 also found every one beatable. Those gardens won at least 9 of 12. Bloom Chime was the tightest of that set, at 9 of 12. Corner Chime, Dew Chime, and Plus Chime won 10 of 12. Puff Chime, Leaf Chime, Narrow Chime, Ember Chime, Quiet Chime, High Chime, and Seventh Glow won 11 of 12. A 12-play check of gardens 178–202 also found every one beatable. Those gardens won at least 11 of 12, 296 of 300 tries overall. Root Corners, Ember Root, Bloom Root, and High Root were the tightest of that set, at 11 of 12. The other 21 gardens won 12 of 12. A 12-play check of gardens 203–227 also found every one beatable. Those gardens won 12 of 12, 300 of 300 tries overall. Later gardens still ask for more score, more colors, and lanterns stacked with older obstacles. Quiet Lamp is the score spike in that set. A 12-play check of gardens 228–252 also found every one beatable. Those gardens won at least 11 of 12, 296 of 300 tries overall. Mirror Line, Mirror Corners, Ember Mirror, and Bloom Mirror were the tightest of that set, at 11 of 12. The other 21 gardens won 12 of 12. Mirrors are stricter than lanterns, so this set sits a step under the lantern batch, which won 300 of 300. Quiet Mirror is the score spike in this set, and Tenth Glow pairs darker mirrors with a diamond and frost. A 12-play check of gardens 253–277 also found every one beatable. Those gardens won at least 10 of 12, 298 of 300 tries overall. Night Cricket was the tightest of that set, at 10 of 12. The other 24 gardens won 12 of 12. Crickets chirp on a hop, two steps one way and one step to the side, so a straight match does nothing. Quiet Cricket is the score spike in that set, and Eleventh Glow pairs darker crickets with a diamond and frost. A 12-play check of gardens 278–302 also found every one beatable. Those gardens won at least 11 of 12, 297 of 300 tries overall. Moth Corners, Ember Moth, and Center Moth were the tightest of that set, at 11 of 12. The other 22 gardens won 12 of 12. Moths flutter on a slant, two steps one way and two steps to the side, so a straight match does nothing and one step on the slant does nothing. Quiet Moth is the score spike in that set, and Twelfth Glow pairs darker moths with a diamond and frost. A 12-play check of gardens 303–327 also found every one beatable. Those gardens won at least 11 of 12, 299 of 300 tries overall. Center Owl was the tightest of that set, at 11 of 12. The other 24 gardens won 12 of 12. Min 11/12, median 12/12, max 12/12. Owls hoot from three steps away in a straight line, so two steps away does nothing and a slant does nothing. Quiet Owl is the score spike in that set, and Thirteenth Glow pairs darker owls with a diamond and frost. Night Owl pairs darker owls with moths. A 12-play check of gardens 328–352 also found every one beatable. Those gardens won 12 of 12, 300 of 300 tries overall. Min 12/12, median 12/12, max 12/12. Hares bound on a long leap, three steps one way and one step to the side, so a straight line does nothing and a short hop does nothing. Quiet Hare is the score spike in that set, and Fourteenth Glow pairs darker hares with a diamond and frost. Night Hare pairs darker hares with owls. A 12-play check of gardens 353–377 also found every one beatable. Those gardens won 12 of 12, 300 of 300 tries overall. Min 12/12, median 12/12, max 12/12. Foxes slink on a prowl, three steps one way and two steps to the side, so a straight line does nothing and a long leap does nothing. Quiet Fox is the score spike in that set, and Fifteenth Glow pairs darker foxes with a diamond and frost. Night Fox pairs darker foxes with hares. A 12-play check of gardens 378–402 also found every one beatable. Those gardens won 12 of 12, 300 of 300 tries overall. Min 12/12, median 12/12, max 12/12. Deer spring on a long slant, three steps one way and three steps to the side, so a straight line does nothing and a prowl does nothing. Quiet Deer is the score spike in that set, and Sixteenth Glow pairs darker deer with a diamond and frost. Night Deer pairs darker deer with foxes. Re-run the tool after you add gardens.

After `www/levels.js` changes, the website and the phone apps both pick them up. GitHub Pages publishes `www`. The Android and iOS builds copy `www` when they run. Do not bump the store version for a garden batch unless you are shipping a new store build on purpose.
