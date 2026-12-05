# AtlasAI Brand Guidelines

> Status: Applied to the web app. The logo, tagline, and palette described here are in
> production use in `apps/web`.

## Logo

The mark is a **tilted wireframe globe pierced by a navigation needle**: a bearing line
launches from the globe's centre toward the upper right, crosses the rim, and ends in an
arrowhead. It reads as "set a course and go" — planning plus motion — rather than a static
map.

### Design rationale

- **Globe + meridian + parallels**, tilted −14°: a globe is the honest, generic symbol for
  "the world"; the tilt breaks the static, encyclopedic feel of a straight-on globe and
  gives the flat wireframe a hint of depth.
- **The needle is the differentiator.** Globes alone are generic; the compass bearing and
  arrowhead carry the product's meaning (intelligent routing, a plan in motion). The needle
  uses the accent color so the eye lands there second, after the globe.
- **Deliberately avoided tropes** of existing travel brands, so the mark does not echo any
  of them: paper planes, location pins dropped on maps, circular swooshes/orbits,
  hot-air balloons, compass roses drawn literally, and globe-with-ring motifs. The needle
  is a straight bearing with a triangular arrowhead — a navigation convention, not any
  company's property.
- **Construction is pure geometry**: one circle, one ellipse, two chords, one line, one
  arrowhead. It survives being drawn at 16 px (favicon) and in single-color print.

### Anatomy

| Element         | Color role         | Notes                                  |
| --------------- | ------------------ | -------------------------------------- |
| Globe wireframe | Foreground/base    | Circle + one meridian + two parallels  |
| Needle + arrow  | Accent (`horizon`) | Crosses the rim; arrowhead is L-shaped |
| Centre dot      | Accent             | The origin of the bearing ("you")      |

### Variants and files

| File                                              | Use                                       |
| ------------------------------------------------- | ----------------------------------------- |
| `apps/web/src/assets/brand/logo-mark.svg`         | Mark, light-on-dark (brand navy surfaces) |
| `apps/web/src/assets/brand/logo-mark-dark.svg`    | Mark, dark-on-light                       |
| `apps/web/src/assets/brand/logo-mark-mono.svg`    | Mark, single color (`currentColor`)       |
| `apps/web/src/assets/brand/logo-lockup-dark.svg`  | Horizontal lockup + tagline on navy       |
| `apps/web/src/assets/brand/logo-lockup-light.svg` | Horizontal lockup + tagline on white      |
| `apps/web/public/favicon.svg`                     | Favicon: mark on a navy tile              |

In React, use the components instead of the static files:

```tsx
import { Logo, LogoLockup } from '@/components/brand';

<Logo size={32} />                          // mark only
<LogoLockup size={28} />                    // mark + wordmark
<LogoLockup size={40} withTagline />        // mark + wordmark + tagline
```

`Logo` and `LogoLockup` accept a `tone` of `auto` (semantic tokens — default),
`light`, `dark`, or `mono`. Prefer `auto`: it follows the active color scheme
automatically. The fixed tones exist for placements on guaranteed backgrounds.

### Usage rules

1. **Clear space**: keep at least the height of the centre dot (≈ 8% of the mark) free on
   all sides.
2. **Minimum size**: 16 px for the mark alone; below 20 px drop the parallels if they
   render muddy — the circle, meridian and needle carry the shape alone.
3. **Don't**: rotate the needle to a different angle, recolor the needle to anything but an
   `atlas-horizon` step, place the light-tone mark on light backgrounds (or vice versa),
   stretch or outline the mark, or add gradients/effects.
4. The wordmark is always `AtlasAI` in the display face (Montserrat semibold) — never
   "Atlas Ai", "atlasai", or "Atlas AI".

## Tagline

**Your World. Intelligently Explored.**

Capitalized as written: sentence-style capitalization on both clauses, ending with a
period. Use it in the footer lockup, marketing surfaces, and page metadata (`<meta
name="description">` in `index.html` already carries it). In running copy, prefer sentence
case paraphrases; the tagline itself is the only place the title-case form appears.

## Color

The AtlasAI color system is anchored in maritime navigation and topographic exploration.
The palette is defined as Tailwind theme tokens in `apps/web/src/index.css`, serving as
the single source of truth for both the UI and brand collateral.

### Core Palettes

The brand comprises four purposeful scales:

1. **Ocean (`atlas-ocean`)**: Deep maritime blues. Serves as the primary brand backdrop,
   primary text, and structural surfaces.
2. **Sand (`atlas-sand`)**: Warm, sun-bleached neutrals. Evokes parchment, maps, and land;
   used for secondary panels, warm cards, and subtle contrast.
3. **Horizon (`atlas-horizon`)**: Electric sea teal. The primary brand accent, representing
   compass bearings, active states, and AI-driven insights. Used sparingly for high emphasis.
4. **Sunset (`atlas-sunset`)**: Warm navigational coral. Reserved strictly for destructive
   actions, critical alerts, friction indicators, and error states.

### Complete Palette Matrix

| Step | Ocean (`atlas-ocean`) | Sand (`atlas-sand`) | Horizon (`atlas-horizon`) | Sunset (`atlas-sunset`) |
| :--- | :-------------------- | :------------------ | :------------------------ | :---------------------- |
| `50` | `#eef4fb`             | `#faf8f5`           | `#e6faf7`                 | `#fdf3f1`               |
| `100`| `#d8e5f4`             | `#f4f0e9`           | `#c2f2eb`                 | `#fbe2de`               |
| `200`| `#b4cbe7`             | `#e8e1d3`           | `#8ee4d9`                 | `#f7c4bc`               |
| `300`| `#86abd5`             | `#d5c9b2`           | `#56d0c2`                 | `#f09e90`               |
| `400`| `#5488bd`             | `#bdab8d`           | `#2fb8ab`                 | `#e57060`               |
| `500`| `#35699f`             | `#a68f6b`           | `#1b9c93`                 | `#d64838`               |
| `600`| `#275382`             | `#8a7354`           | `#127d78`                 | `#bf3122`               |
| `700`| `#1e4166`             | `#6d5b44`           | `#11645f`                 | `#9f271a`               |
| `800`| `#182f4c`             | `#4d4032`           | `#104f4c`                 | `#7f2317`               |
| `900`| `#0b1220`             | `#2e261d`           | `#0d3231`                 | `#5d1d13`               |

### Semantic Token Architecture

All UI components must consume semantic CSS variables rather than raw palette steps.
This guarantees clean theme flipping between dark mode (default) and light mode
(`prefers-color-scheme: light`):

| Semantic Token           | Dark Scheme (Default)           | Light Scheme (`prefers-color-scheme`) | Usage                                    |
| ------------------------ | ------------------------------- | ------------------------------------- | ---------------------------------------- |
| `--atlas-bg`             | `atlas-ocean-900` (`#0b1220`)   | `atlas-ocean-50` (`#eef4fb`)          | Root viewport background                 |
| `--atlas-surface`        | `atlas-ocean-800` (`#182f4c`)   | `#ffffff`                             | Elevated cards, navigation bar, popovers |
| `--atlas-border`         | `atlas-ocean-700` (`#1e4166`)   | `atlas-ocean-200` (`#b4cbe7`)         | 1px hairline component borders           |
| `--atlas-text`           | `atlas-ocean-50` (`#eef4fb`)    | `atlas-ocean-900` (`#0b1220`)         | Primary body text and headings           |
| `--atlas-muted`          | `atlas-ocean-300` (`#86abd5`)   | `atlas-ocean-600` (`#275382`)         | Secondary labels, captions, metadata     |
| `--atlas-accent`         | `atlas-horizon-300` (`#56d0c2`) | `atlas-horizon-600` (`#127d78`)       | Interactive text, icons, badges          |
| `--atlas-accent-strong`  | `atlas-horizon-400` (`#2fb8ab`) | `atlas-horizon-700` (`#11645f`)       | Primary CTA buttons, "AI" wordmark mark  |

### Static Brand Asset Mapping

Static SVG assets cannot consume runtime CSS variables and pin fixed hex values. When
updating the core palette tokens, these pinned hex values must be updated in sync:

| Token               | Hex Value   | Fixed Role in Brand Assets             |
| ------------------- | ----------- | -------------------------------------- |
| `atlas-ocean-900`   | `#0b1220`   | Brand navy: logo tile, dark mark globe |
| `atlas-ocean-50`    | `#eef4fb`   | Light mark globe strokes on navy       |
| `atlas-ocean-300`   | `#86abd5`   | Muted tagline text in navy lockup      |
| `atlas-horizon-300` | `#56d0c2`   | Needle on navy / dark scheme accent    |
| `atlas-horizon-600` | `#127d78`   | Needle on light / light scheme accent  |

### Contrast & Accessibility (WCAG 2.1)

- **Dark Scheme**: High-contrast pairing of `--atlas-text` (`#eef4fb`) on `--atlas-bg`
  (`#0b1220`) achieves a 14.2:1 contrast ratio, comfortably exceeding WCAG AAA standards.
- **Accent Contrast**: `atlas-horizon-300` (`#56d0c2`) provides high legibility on dark
  surfaces (`#0b1220`), but must **never** be used for body text on light backgrounds.
  In light mode, the system flips to `atlas-horizon-600` (`#127d78`) or `700` (`#11645f`)
  to ensure a minimum 4.5:1 AA contrast ratio.
- **Destructive Actions**: Always use `atlas-sunset-500` or `600` for critical/destructive
  buttons with white text to maintain legible error signaling.

## Typography

- **Display/headings**: Montserrat (geometric sans), loaded as `--font-display` with a
  system fallback. Used for the wordmark, headings, and buttons.
- **Body**: the system UI stack (`--font-sans`) for zero-cost first paint.

No other families are approved. Weight discipline: 600 for the wordmark and headings,
400/500 for body.

### Type scale

Roles, not arbitrary sizes. These are the sizes actually used in `apps/web`; a new
component should pick the closest role rather than inventing a size.

| Role            | Classes                                        | Use                                        |
| --------------- | ---------------------------------------------- | ------------------------------------------ |
| Page title      | `text-4xl md:text-5xl lg:text-6xl`, leading 1.1 | The single `h1` per page (hero)            |
| Section title   | `text-lg md:text-xl`, weight 600               | `SectionHeading` — `h2`/`h3` section heads |
| Eyebrow         | `text-xs`, weight 600, `tracking-widest`, caps | Small label above a title, accent colour   |
| Body            | `text-sm` / `text-base`, `md:text-lg` on hero  | Paragraphs and descriptions                |
| Supporting      | `text-sm`, `--atlas-muted`                     | Captions, metadata, footer copy            |
| Control         | `text-sm` (buttons `sm`/`md`), `text-base` `lg`| Buttons, inputs, nav links                 |

Rules that keep the scale honest:

- **One size per role.** A section title is the same size whether it is an `h1`, `h2`, or
  `h3` — the tag is for document outline, the size is for visual hierarchy.
- **Tight headings, comfortable body.** Headings run at 1.1–1.15 line height; body at the
  root 1.55. Never let a heading inherit body leading — the ink then crowds its box.
- **Long words need air.** `text-balance` on large headings and `text-pretty` on paragraphs
  are the default; they prevent the 320 px overflow case the hero was tuned for.
- **Eyebrows are the only all-caps text.** Everything else is sentence case.
- **Numbers align in columns.** Tabular figures (`tabular-nums`) wherever times, durations,
  prices, or coordinates stack vertically.

### Wordmark

The lockup wordmark is not a font file — it is live text: `Atlas` in `--atlas-text`,
`AI` in `--atlas-accent-strong`, display face at weight 600, `tracking-tight`. Its size is
proportional to the mark (`size × 0.62`), so never set it independently of the logo.

## Components and Surfaces

A few cross-cutting rules for the shared UI kit (`apps/web/src/components/ui`).

- **Buttons** (`Button`): four variants — `primary` (horizon fill, white text),
  `secondary` (transparent, border), `ghost` (text only), `danger` (sunset fill). Three
  sizes: `sm` 32 px, `md` 40 px, `lg` 48 px tall. Every variant has a visible
  `focus-visible` outline in a horizon step; never remove it, only recolor.
- **Badges** (`Badge`): pill shape (`rounded-badge`), `text-xs`, weight 500. `accent` and
  `success` both resolve to horizon; `warning` uses sand, `danger` uses sunset. Use
  `withDot` for live status, not for static categories.
- **Cards and panels**: `rounded-panel`, 1 px `--atlas-border`, `--atlas-surface` fill,
  `--spacing-card` padding. No drop shadow at rest; a shadow is added only when a panel
  floats above the page.
- **Inputs**: `h-12` for primary search fields, `rounded-panel`, `--atlas-bg` fill, border
  that strengthens to `atlas-ocean-400` on hover and a horizon `focus` outline. Labels are
  always present — `sr-only` when the design hides them.
- **States**: `EmptyState` and `LoadingSpinner` carry the same muted/panel styling; an
  empty view is a calm, explained state, never a bare "No results" with no next step.

### Interactive states

Every interactive element defines the same four states, in this order:

1. **Rest** — semantic tokens only.
2. **Hover** — one step brighter (fill) or a text colour shift; never a size change.
3. **Focus-visible** — a 2 px horizon outline with a 2 px offset. Keyboard users get this
   and mouse users do not; do not swap it for `outline: none`.
4. **Disabled** — 50% opacity, pointer events off, `aria-busy` while loading.

## Accessibility

Accessibility is part of the brand, not a checklist applied afterwards.

- **Contrast**: body text and controls meet WCAG AA (4.5:1) in both schemes; large headings
  target AAA. See the Color section for the exact pairings.
- **Colour is never the only signal.** Status badges pair colour with a dot and a word;
  errors pair the sunset tone with explicit text.
- **Focus is always visible** and always a horizon outline — it is a brand colour, not a
  browser default.
- **The logo has a name.** `Logo` and `LogoLockup` render a `<title>`/`aria-label`; pass
  `title=""` only when adjacent visible text already names the product.
- **Icons are decorative by default** (`aria-hidden`); the text around them is the label.
- **Motion is optional.** Transitions are short (150 ms) colour/opacity changes; there is
  no motion that carries meaning, so `prefers-reduced-motion` users lose nothing.
- **Tap targets** are at least 40 px in one dimension on touch layouts (buttons `md`/`lg`,
  padded footer links).

## Iconography

The icon set (`apps/web/src/components/ui/icons.tsx`) is drawn to sit beside the
wireframe mark: geometric, line-only, and never pictorial. Every icon shares the same
construction so a new one can be added without a visual audit.

| Rule        | Value                                                    |
| ----------- | -------------------------------------------------------- |
| Canvas      | 24 × 24 px, no padding baked into the viewBox             |
| Stroke      | `1.75` px, `currentColor`                                 |
| Terminals   | `stroke-linecap="round"`, `stroke-linejoin="round"`       |
| Fill        | `fill="none"` — the set is line art, not silhouettes      |
| Corners     | Outer rounded rectangles use `rx` 2–2.5                   |
| Density     | 3–5 elements per icon; drop detail before shrinking it    |

Icons are decorative by default (`aria-hidden`); the adjacent text is the label. Pass
`title` only when an icon is the sole content of a control. Current set:
`ItineraryIcon`, `BudgetIcon`, `DiscoveryIcon`, `RouteIcon`, `RecommendationsIcon`.

**Don't** mix in a third-party icon pack (Lucide, Heroicons, Material) — mixed stroke
weights and corner radii are the most visible inconsistency in a UI this sparse. If a
glyph is missing, draw it on the same 24 px grid with the same 1.75 px stroke.

## Layout, Radii and Surface Depth

Spacing and radii are named tokens in `index.css`, so page rhythm stays identical across
screens instead of being re-invented per component.

| Token               | Value     | Use                                        |
| ------------------- | --------- | ------------------------------------------ |
| `--spacing-section` | `4.5rem`  | Vertical gap between major page sections   |
| `--spacing-gutter`  | `1.5rem`  | Page container side padding (`px-gutter`)  |
| `--spacing-card`    | `1.25rem` | Inner padding of panels and cards          |
| `--radius-panel`    | `1rem`    | Cards, search fields, map frames, buttons  |
| `--radius-badge`    | `999px`   | Pills, status badges, category tags        |

Content width is capped at `max-w-5xl` and centred; text blocks inside it stay at
`max-w-2xl` or narrower so line length never exceeds a comfortable measure.

**Depth comes from borders, not shadows.** The default surface treatment is a 1 px
`--atlas-border` hairline on `--atlas-surface`; a soft shadow is reserved for genuinely
floating layers (popovers, map popups). Large blurry shadows, glassmorphism, and
multi-layer glows are out of scope — they fight the topographic, technical feel of the
mark.

## Cartography and Maps

Maps are a primary surface, not decoration, so their styling is part of the brand.

- **Frame**: maps live inside `rounded-panel` with a 1 px `--atlas-border` edge, the same
  treatment as any other panel.
- **Attribution**: OpenStreetMap attribution is mandatory and must stay legible at all
  sizes; never hide or restyle it into illegibility.
- **Waypoints**: a compass-coordinate marker — horizon ring, solid centre dot — rather
  than a generic teardrop pin. The pin is one of the tropes the logo deliberately avoids.
- **Routes**: 3 px line in `atlas-horizon-400`, with a lighter `atlas-horizon-200` casing
  underneath when the route crosses busy tiles.
- **Tile style**: prefer muted, low-saturation tiles so routes and markers carry the
  colour. The current `DestinationMap` uses the default OpenStreetMap raster layer; when
  a custom tile style is introduced it should follow the ocean/sand palette above.
- **Interaction**: scroll-wheel zoom stays off inside page flow (`scrollWheelZoom={false}`)
  so the map never hijacks page scrolling; zoom is drag/pinch and the +/− controls.

## External Assets

Assets outside the app carry the same mark and palette. None of these exist yet except
the favicon; they are specified here so they are produced consistently.

| Asset                  | Size                  | Spec                                                                     |
| ---------------------- | --------------------- | ------------------------------------------------------------------------ |
| Favicon                | 32 × 32 (SVG)         | Exists at `apps/web/public/favicon.svg` — mark on a navy tile            |
| Apple touch icon       | 180 × 180 PNG         | Navy tile, mark at ~60% width, no rounded corners (iOS masks them)       |
| PWA icons              | 192 and 512 PNG       | Navy tile, mark centred, safe area ≥ 10%                                 |
| Open Graph / social    | 1200 × 630 PNG        | `LogoLockup` on `atlas-ocean-900`, tagline beneath, no busy imagery      |
| GitHub / repo avatar   | 460 × 460 PNG         | Mark only, no wordmark — wordmarks vanish at avatar size                 |

When a raster asset is generated, export at 2× and downscale; never upscale a screenshot
of the mark.

## Governance

A short checklist for design review and pull requests. If a change fails a line here, it
is a brand change and needs the doc updated in the same commit.

**Identity**

- [ ] Clear space around the mark is at least the centre-dot height (≈ 8%).
- [ ] The needle still points to the upper right; the −14° tilt is unchanged.
- [ ] The wordmark reads `AtlasAI` — never "Atlas AI", "Atlas Ai", or "atlasai".
- [ ] Only `atlas-horizon` steps colour the needle.

**Colour**

- [ ] Components use semantic tokens (`--atlas-text`, `--atlas-accent`), not raw palette
      steps or hard-coded hex.
- [ ] Any palette change updates `index.css`, the SVG assets, and the tables above in one
      commit.
- [ ] `atlas-horizon-300` is never used as text on a light background.
- [ ] `atlas-sunset` appears only on destructive or urgent states.

**Typography and copy**

- [ ] Headings use the display face at weight 600; buttons use it at 500 (`font-medium`).
- [ ] Body and supporting copy stay at weight 400/500.
- [ ] The tagline appears exactly as "Your World. Intelligently Explored."
- [ ] Numeric data (times, durations, coordinates, prices) uses tabular figures where the
      layout is columnar.

**Surfaces**

- [ ] Panels use the border treatment, not a new shadow.
- [ ] Icons come from the in-house set at 1.75 px stroke.
- [ ] New UI passes WCAG AA contrast in both dark and light schemes.
