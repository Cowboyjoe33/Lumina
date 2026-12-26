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
| `herons` | no | A heron in a cell. It does not fall. The heron shows one stone color. A matched stone of that color exactly four steps away, in the same row or the same column, wades one layer. A stone one, two, or three steps away does nothing, and a stone five or more steps away does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the heron wades one layer, whatever color it shows. A darker heron (`layers: 2`) takes two wades. Clearing every heron is part of the goal. Herons are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, or deer. |
| `otters` | no | An otter in a cell. It does not fall. The otter shows one stone color. A matched stone of that color a glide away glides one layer. A glide is four steps one way and one step to the side. A straight line does nothing, and a long leap (three steps and one to the side) does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the otter glides one layer, whatever color it shows. A darker otter (`layers: 2`) takes two glides. Clearing every otter is part of the goal. Otters are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, or herons. |
| `beavers` | no | A beaver in a cell. It does not fall. The beaver shows one stone color. A matched stone of that color a paddle away paddles one layer. A paddle is four steps one way and two steps to the side. A straight line does nothing, and a glide (four steps and one to the side) does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the beaver paddles one layer, whatever color it shows. A darker beaver (`layers: 2`) takes two paddles. Clearing every beaver is part of the goal. Beavers are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, or otters. |
| `badgers` | no | A badger in a cell. It does not fall. The badger shows one stone color. A matched stone of that color a dig away digs one layer. A dig is four steps one way and three steps to the side. A straight line does nothing, and a paddle (four steps and two to the side) does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the badger digs one layer, whatever color it shows. A darker badger (`layers: 2`) takes two digs. Clearing every badger is part of the goal. Badgers are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, otters, or beavers. |
| `kestrels` | no | A kestrel in a cell. It does not fall. The kestrel shows one stone color. A matched stone of that color a dive away dives one layer. A dive is four steps one way and four steps to the side. A straight line does nothing, and a dig (four steps and three to the side) does nothing. A short slant does nothing. A match of any other color does nothing. A special that hits the kestrel dives one layer, whatever color it shows. A darker kestrel (`layers: 2`) takes two dives. Clearing every kestrel is part of the goal. Kestrels are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, otters, beavers, or badgers. |
| `swans` | no | A swan in a cell. It does not fall. The swan shows one stone color. A matched stone of that color exactly five steps away, in the same row or the same column, sails one layer. A stone one, two, three, or four steps away does nothing, and a stone six or more steps away does nothing. A match on a slant does nothing. A match of any other color does nothing. A special that hits the swan sails one layer, whatever color it shows. A darker swan (`layers: 2`) takes two sails. Clearing every swan is part of the goal. Swans are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, otters, beavers, badgers, or kestrels. A swan in the middle four cells cannot be reached by a five-step match, so gardens keep swans off those cells. |
| `geese` | no | A goose in a cell. It does not fall. The goose shows one stone color. A matched stone of that color a waddle away honks one layer. A waddle is five steps one way and one step to the side. A straight line does nothing, and a sail (five steps in a straight line) does nothing. A match of any other color does nothing. A special that hits the goose honks one layer, whatever color it shows. A darker goose (`layers: 2`) takes two honks. Clearing every goose is part of the goal. Geese are not placed on holes, slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, otters, beavers, badgers, kestrels, or swans. A goose in the middle four cells cannot be reached by a waddle, so gardens keep geese off those cells. |
| `holes` | no | Cells that are not part of the board. Stones fall through them. This is how a garden gets a shape. |

`jelly`, `ice`, `slate`, `buds`, `puffs`, `wicks`, `reeds`, `bells`, `roots`, `lanterns`, `mirrors`, `crickets`, `moths`, `owls`, `hares`, `foxes`, `deer`, `herons`, `otters`, `beavers`, `badgers`, `kestrels`, `swans`, `geese`, and `holes` use a `kind`:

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

`layers` is 1 or 2. Puffs use layers. Wicks use layers. Reeds use layers. Bells use layers. Roots use layers. Lanterns use layers. Mirrors use layers. Crickets use layers. Moths use layers. Owls use layers. Hares use layers. Foxes use layers. Deer use layers. Herons use layers. Otters use layers. Beavers use layers. Badgers use layers. Kestrels use layers. Swans use layers. Geese use layers. Buds do not use layers. Holes do not use layers.

The first time a player reaches a garden that uses a challenge they have not seen, the game shows a small pop-up before play. It has a title, a picture, one or two plain sentences, and a Got it button. The phone remembers that challenge. Stars and unlocked gardens stay in the same save as before. Beating garden 22 opens garden 23. It does not wipe gardens 1–22.

These challenges already have a pop-up: color goals (`collect`), puddles (`jelly`), frost (`ice`), gaps (`holes`), slate, buds, puffs, wicks, reeds, bells, roots, lanterns, mirrors, crickets, moths, owls, hares, foxes, deer, herons, otters, beavers, badgers, kestrels, swans, and geese. The words live in `MECHANIC_INTROS` in `www/index.html`. The game decides what to show by looking at the fields on the garden. You do not list gardens by hand.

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

## How hard a garden should be

Gardens 1–8 stay gentle. A new player should be able to clear them with simple matches, and the move budget stays roomy. From garden 9 the score goal and the move budget both tighten. By gardens 20–30 a clear should take real matching, not a handful of swaps. By garden 55 a capable player should need most of the moves.

Do not give later gardens 70–100 moves just because a new obstacle is strict. A greedy hint that finishes with 30 or more moves left means the garden is still too easy. Raise the score goal so leftover play is needed, or trim the move budget, then check that the garden is still beatable.

Score goals should sit near the score a clear actually produces. A match of 3 stones is worth 60 points before cascades, and a cascade is worth more. If a garden's score goal is far below the score the hint reaches while clearing the other goals, a capable player will finish in a few moves.

When a garden is won, leftover moves and leftover special stones add bonus points:

- 50 points for each leftover move
- 100 points for each leftover Beam or Burst
- 160 points for each leftover Nova

Those bonus points count toward the garden score and the stars. Keep `s2` and `s3` above the score goal so 2 stars and 3 stars still ask for a stronger clear.

The first garden that uses a new obstacle can be a little kinder than the gardens after it, but it should still ask for more than a few moves.

## Check that a garden can be beaten

From the project folder, with Node installed:

```bash
node tools/solve-levels.mjs
```

The tool plays every garden several times with the same greedy hint the game offers. You can check a slice with `node tools/solve-levels.mjs 12 23 30` (attempts, first garden, last garden). A garden with a win rate of 0 needs more moves or an easier goal. Harder gardens should win less often than early ones, and none should be impossible.

The tool needs the `puppeteer-core` package and Chrome. If Chrome is not on the default path, set `CHROME` to the browser program.

After the difficulty pass, a 4-play check of gardens 1–402 found every garden beatable. Early gardens still win most tries. Later gardens win less often, which is the point. A 12-play check of gardens 1–12 won 12 of 12 on gardens 1–8. Tide Count won 10 of 12, Dew Checks won 5 of 12, Dusk and Bloom won 11 of 12, and Thick Center won 10 of 12. A 12-play check of gardens 50–60 found every one beatable. Bud Peak, First Puffs, and Thick Puffs won 12 of 12. Seed Drift, the garden around level 55, won 7 of 12 after its score goal rose and its move budget fell. Garden Wall won 6 of 12 and Second Glow won 4 of 12. A 12-play check of gardens 390–402 also found every one beatable. Bloom Deer was the tightest of that set. An 8-play sample of Seed Drift used about 14 to 16 of 22 moves. Before this pass the same hint often cleared Seed Drift in about 10 of 30 moves, and later gardens often finished with 50 or more moves left. A 12-play check of gardens 403–427 found every one beatable. First Heron won 12 of 12 and used about 12 to 27 of 32 moves. Heron Line and Center Heron each won 6 of 12. Thick Heron used about 14 to 25 of 34 moves. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 428–452 found every one beatable. First Otter won 11 of 12 and used about 11 to 30 of 30 moves. Dark Otter won 10 of 12 and used about 9 to 26 of 26 moves. Diamond Otter and Frost Otter each won 12 of 12. Slate Otter won 5 of 12, Center Otter and Eighteenth Glow each won 7 of 12, and Bloom Otter won 8 of 12. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 453–477 found every one beatable. First Beaver won 11 of 12 and used about 11 to 30 of 30 moves. Dark Beaver won 9 of 12 and used about 10 to 26 of 26 moves. Thick Beaver and Middle Beavers each won 12 of 12. Split Beavers, Plus Beaver, Center Beaver, and Nineteenth Glow each won 5 of 12. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 478–502 found every one beatable. First Badger won 10 of 12 and used about 14 to 30 of 30 moves. Dark Badger won 9 of 12 and used about 6 to 28 of 28 moves. Split Badgers, Dew Badger, Diamond Badger, Badger Posts, Tide Badger, Bloom Badger, and High Badger each won 10 of 12. Plus Badger won 4 of 12. Narrow Badger, Sun Badger, and Twentieth Glow each won 5 of 12. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 503–527 found every one beatable. First Kestrel won 7 of 12 and used about 16 to 30 of 30 moves. Dark Kestrel won 10 of 12 and used about 13 to 28 of 28 moves. Diamond Kestrel, Thick Kestrel, and Ember Kestrel each won 11 of 12. Frost Kestrel and Middle Kestrels each won 4 of 12. Sun Kestrel and Center Kestrel each won 5 of 12. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 528–552 found every one beatable. First Swan won 10 of 12 and used about 18 to 32 of 32 moves. Dark Swan won 10 of 12 and used about 18 to 28 of 28 moves. Quiet Swan won 11 of 12. Frost Swan and Middle Swans each won 4 of 12. Swan Line, Swan Corners, High Swan, Center Swan, and Night Swan each won 5 of 12. No garden in that set finished with 30 or more moves left on average. A 12-play check of gardens 553–577 found every one beatable. First Goose won 10 of 12 and used about 9 to 32 of 32 moves. Dark Goose won 8 of 12. Thick Goose won 10 of 12 and used about 16 to 34 of 34 moves. Goose Posts, Bloom Goose, and Center Goose each won 11 of 12. Bud Goose and Tide Goose were the tightest at 3 of 12. Goose Line, Leaf Goose, and Night Goose each won 5 of 12. No garden in that set finished with 30 or more moves left on average. Re-run the tool after you add gardens, and look at moves used as well as win rate.

After `www/levels.js` changes, the website and the phone apps both pick them up. GitHub Pages publishes `www`. The Android and iOS builds copy `www` when they run. Do not bump the store version for a garden batch unless you are shipping a new store build on purpose.
