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

## Behavior

- **Stepping forward** zooms to each zoom step's target in document order.
- **Stepping backward** returns the viewpoint to the previous zoom step, or to the full slide if none remain. The visible zoom step with the highest fragment index always wins.
- **Jumping into a slide** mid-deck (URL hash, overview, `Reveal.slide()`) syncs the viewpoint to the current fragment state.
- **Leaving the slide** resets its transform, so other slides are unaffected.
- The camera move is a 0.8s ease-in-out transition, and targets get 40px of breathing room. Both are constants (`DURATION`, `PADDING`) at the top of the script.

## Caveats

- On slides containing `.zoom-vp`, all fragments are renumbered in document order, so an explicit `fragment-index` attribute is not supported there. Control ordering by placement instead (e.g. empty `zoom-to` spans).
- A span that wraps across lines has a bounding box covering all its lines, which makes for an underwhelming zoom. Keep zoom targets on a single line, or target the enclosing block instead.
- Slide transitions that themselves transform the section (e.g. `zoom`) may interact oddly with an actively zoomed slide; the default and `none`/`fade` transitions are safe.
