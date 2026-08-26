# Zoom with viewpoint

A set of fragments for Quarto reveal.js presentations that move the *viewpoint* instead of the content. Elements stay exactly where they are on the slide; the camera zooms and pans between them as you step through fragments.

**[See the live demo](https://emilhvitfeldt.github.io/quarto-revealjs-zoom/)**, which walks through every feature with the source shown on each slide.

## Installing

```bash
quarto add emilhvitfeldt/quarto-revealjs-zoom
```

This will install the extension under the `_extensions` subdirectory. If you're using version control, you will want to check in this directory.

## Setup

Add the filter to your presentation's YAML header:

```yaml
format:
  revealjs: default
filters:
  - zoom-vp
```

## Usage

`.zoom-vp` marks a zoom step. Zoom steps participate in the slide's normal fragment stepping (forward and backward) in document order, and mix freely with ordinary fragments.

### Zoom to a visible element

Add `.zoom-vp` to any element. The element is visible from the start; when its turn comes in the fragment order, the viewpoint zooms to it. No ids needed.

```markdown
Here is a paragraph with [a key phrase]{.zoom-vp} we want a closer look at.
```

### Reveal and zoom at the same time

Combine with `.fragment`: the element starts hidden, then appears and receives the zoom in one step.

```markdown
- [appears and zooms at the same time]{.fragment .zoom-vp}
```

### Zoom back out

An empty reset span returns to the exact original full-slide view:

```markdown
[]{.zoom-vp .zoom-reset}
```

### Zoom to another element by selector

For out-of-order camera moves or revisiting a target, use an empty span with `zoom-to` and any CSS selector (resolved within the current slide):

```markdown
Some text with [an important detail]{#pt1} in it.

[]{.zoom-vp zoom-to="#pt1"}
```

### Zoom to a region by coordinates

As a backup when no element is convenient to target (an area of an image, part of a plot), give an explicit rectangle in slide coordinates with `zoom-rect="x, y, width, height"`. The coordinate space is the presentation's logical size (e.g. 1280×720), with the origin in the top-left corner. The rect is framed exactly as given, with no extra padding.

```markdown
[]{.zoom-vp zoom-rect="640, 0, 640, 360"}
```

`zoom-rect` takes precedence over `zoom-to` if both are present.

### A full slide

```markdown
## My slide

Some text with [a key phrase]{.zoom-vp} in the middle.

- normal bullet
- [reveals and zooms]{.fragment .zoom-vp}
- ends on [this detail]{.zoom-vp}

[]{.zoom-vp .zoom-reset}
```

## Tuning the animation

```yaml
zoom-vp:
  rho: 1.42       # zoom/pan trade-off: higher pulls further out before panning
  speed: 1.7      # screen widths of optical flow per second
  duration: 0.8   # seconds; a fixed duration, overriding speed
```

Any individual step can override the deck with `zoom-rho`, `zoom-speed`, or `zoom-duration`:

```markdown
[]{.zoom-vp zoom-to="#pt1" zoom-duration="2"}
```

With `speed`, a step's length is proportional to how far the camera actually travels, so distant targets take longer than nearby ones. That is what keeps the motion feeling even across a slide. Set `duration` instead if you would rather every step took the same time.

## How the camera moves

The camera follows the optimal path derived in van Wijk & Nuij, [*Smooth and efficient zooming and panning*](https://www.win.tue.nl/~vanwijk/zoompan.pdf) (IEEE InfoVis 2003), the same model behind d3-zoom's `interpolateZoom`.

The naive approach, interpolating the CSS transform, moves scale linearly and pans in a straight line on screen. Between two far-apart targets at high zoom that drags a narrow strip of the slide past the viewer, and the apparent speed lurches. Instead, each view is reduced to a center and a visible width, and the camera follows the geodesic between two such views under a metric derived from perceived optical flow. The result arcs out, across, and back in, at a perceived velocity that stays constant for the whole move.

`rho` is the one aesthetic knob in that model. Theory gives `6^(1/4) ≈ 1.565`; the paper's own user study preferred 1.42, which is the default here. `speed` defaults to 1.7 rather than the paper's 0.9, which was measured for interactive map browsing: 1.7 keeps a typical slide zoom close to the 0.8s this extension used before.

## Behavior

- **Stepping forward** zooms to each zoom step's target in document order.
- **Stepping backward** returns the viewpoint to the previous zoom step, or to the full slide if none remain. The visible zoom step with the highest fragment index always wins.
- **Jumping into a slide** mid-deck (URL hash, overview, `Reveal.slide()`) syncs the viewpoint to the current fragment state, instantly rather than animating.
- **Leaving the slide** resets its transform, so other slides are unaffected.
- **Interrupting a move**, by stepping again before it finishes, redirects the camera from wherever it is with no visible seam.
- **`prefers-reduced-motion: reduce`** skips the animation and jumps straight to each target.
- Zoom targets get 40px of breathing room, the `PADDING` constant at the top of the script.

## Caveats

- On slides containing `.zoom-vp`, all fragments are renumbered in document order, so an explicit `fragment-index` attribute is not supported there. Control ordering by placement instead (e.g. empty `zoom-to` spans).
- A span that wraps across lines has a bounding box covering all its lines, which makes for an underwhelming zoom. Keep zoom targets on a single line, or target the enclosing block instead.
- Slide transitions that themselves transform the section (e.g. `zoom`) may interact oddly with an actively zoomed slide; the default and `none`/`fade` transitions are safe.
