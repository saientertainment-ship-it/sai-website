# SAI Entertainment — Design system

The web expression of the approved Digital Archive brand kit. Tokens live in `style.css` (`:root`) and are mirrored for motion in `motion.js` (`MOTION`).

## Idea
*What happens in between.* Content arrives from the space between things: the slogan's two lines part to reveal the cover, media open from a seam, dark fields widen into the frame, pages hand over through a Deep Forest gap.

## Colour (approved, do not alter)
| Token | Value | Role |
|---|---|---|
| `--olive` | #606C38 | Signature mark, modules, rules, the headline ticker field |
| `--forest` | #242D25 | Text; dark fields (hero, explorer, footer, menu) |
| `--parchment` | #F2EEE3 | Primary reading ground |
| `--stone` | #B7B3A6 | Rules, secondary text on dark |
| `--amber` | #D9A441 | One "in between" cell per composition, status markers, focus on dark |

Fields switch with `data-theme="dark" | "olive"`; semantic tokens (`--bg`, `--ink`, `--ink-2`, `--rule`, `--focus`) follow.

## Type
Fraunces (display, optical size auto, weight 520–660; variable weight is animated in the section index) and IBM Plex Sans (text, labels). Scale: `--fs-hero` → `--fs-label`. Labels: 12px, 600, uppercase, tracking .16em. Reading: 66ch measure, 1.7 line height.

Section voices (same system, different register): Worlds light 300 · Craft Plex Sans bold caps · Play Fraunces 860 · Industry Plex Sans 500 caps · Culture Fraunces 560.

## Modules
Corner fragment and three-cell step from `SAI_Phase_1/04_Pattern`, built in `art.js`. Bar = 20% of the tile, step cell = 1/3. Used for glyphs, the hero canvas (`grid.js`), campaign illustrations and the Weekly cover concept. The standalone favicon stays the kit's monogram (`assets/brand/mark.png`).

## Layout
12 columns, `--max` 1480px, `--gutter` clamp(1rem, 4vw, 3.5rem). Square corners everywhere. Asymmetric story compositions (lead overlapping its media; staggered secondary pieces). Breakpoints: 600 / 900 / 1024 / 1100.

## Motion
| Token | Value | Use |
|---|---|---|
| `--ease-out` / `expo.out` | cubic-bezier(.16,1,.3,1) | arrivals |
| `--ease-in` | cubic-bezier(.7,0,.84,0) | exits |
| `expo.inOut` | — | masks and seams |
| `steps(n)` | — | brand-module moments only (preview swap, glyph cells) |
| durations | 160 / 320 / 700 / 1100 ms | micro / UI / hero / cinematic |
| stagger | 28 ms chars · 50 ms words · 90 ms lines · 60 ms lists | |

Scroll motion is scrubbed or played once; nothing moves on its own for more than 5 seconds (the ticker is scroll-driven, the canvas goes dormant). Everything is reverted per route (`teardownMotion`). With reduced motion or without GSAP every element is shown in its final state.

## Images
No merchandise or mockup photography appears on the site. Section illustrations (`categoryArtwork`: Worlds ridges, Craft blueprint, Play level, Industry stacks, Culture ring), `heroArt`, `aboutArt`, `eraIcon` and `weeklyCover` are drawn from the modules, and their `.m` elements assemble on reveal. News photography in `assets/articles/` must be free-licensed or permission-cleared, credited in `imageCredit` with `imageSource`. Logos use `coverFit: 'contain'` and are never cropped.
