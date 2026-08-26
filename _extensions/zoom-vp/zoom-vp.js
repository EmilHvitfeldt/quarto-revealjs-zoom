// Zoom with viewpoint
// Instead of moving elements on screen, the viewpoint (camera) zooms and
// pans between elements as you step through fragments.

(function () {
  const PADDING = 40; // px of breathing room around element zoom targets
  const DURATION = "0.8s";

  function currentZoomFragment(slide) {
    // the visible zoom fragment with the highest fragment index wins
    // (DOM order and fragment order can differ)
    const visible = [...slide.querySelectorAll(".fragment.visible.zoom-vp")];
    visible.sort(
      (a, b) =>
        (+a.getAttribute("data-fragment-index") || 0) -
        (+b.getAttribute("data-fragment-index") || 0)
    );
    return visible.length ? visible[visible.length - 1] : null;
  }

  function resolveTarget(slide, fragment) {
    const sel = fragment.getAttribute("data-zoom-to");
    if (sel) return slide.querySelector(sel);
    return fragment;
  }

  // "x, y, w, h" in slide coordinates (e.g. 1280x720 space)
  function parseZoomRect(fragment) {
    const spec = fragment.getAttribute("data-zoom-rect");
    if (!spec) return null;
    const nums = spec.split(/[,\s]+/).filter(Boolean).map(Number);
    if (nums.length !== 4 || nums.some(isNaN)) return null;
    const [x, y, rw, rh] = nums;
    return { x, y, rw, rh };
  }

  function applyZoom(slide) {
    const fragment = currentZoomFragment(slide);

    if (!fragment || fragment.classList.contains("zoom-reset")) {
      slide.style.transition = `transform ${DURATION} ease-in-out`;
      slide.style.transform = "";
      return;
    }

    const w = slide.offsetWidth;
    const h = slide.offsetHeight;

    let rx, ry, rw, rh, padding;
    const zoomRect = parseZoomRect(fragment);
    if (zoomRect) {
      // explicit rect in slide coordinates, used as-is
      ({ x: rx, y: ry, rw, rh } = zoomRect);
      padding = 0;
    } else {
      const target = resolveTarget(slide, fragment);
      if (!target) return;

      // measure with the current transform in place: the zoom is a uniform
      // scale + translate, so normalizing by the slide's own on-screen rect
      // cancels out both reveal's scaling and any active zoom/transition
      const slideRect = slide.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const revealScale = slideRect.width / w;

      rx = (rect.left - slideRect.left) / revealScale;
      ry = (rect.top - slideRect.top) / revealScale;
      rw = rect.width / revealScale;
      rh = rect.height / revealScale;
      padding = PADDING;
    }

    const scale = Math.min(w / (rw + padding * 2), h / (rh + padding * 2));
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    const tx = w / 2 / scale - cx;
    const ty = h / 2 / scale - cy;

    slide.style.transformOrigin = "0 0";
    slide.style.transition = `transform ${DURATION} ease-in-out`;
    slide.style.transform = `scale(${scale}) translate(${tx}px, ${ty}px)`;
  }

  function maybeZoom() {
    const slide = Reveal.getCurrentSlide();
    if (!slide) return;
    // only react if the slide contains zoom fragments
    if (!slide.querySelector(".zoom-vp")) return;
    applyZoom(slide);
  }

  function setup() {
    // a bare .zoom-vp (no .fragment) is a pure camera step: promote it to a
    // reveal "custom effect" fragment, which stays visible and gets no fade
    document
      .querySelectorAll(".reveal .slides section .zoom-vp:not(.fragment)")
      .forEach((el) => el.classList.add("fragment", "custom"));

    // reveal numbers pre-existing fragments before the promoted ones exist,
    // so on slides using zoom-vp, drop the assigned indices and renumber all
    // fragments in document order (explicit fragment-index is not supported
    // on these slides)
    document.querySelectorAll(".reveal .slides section").forEach((sec) => {
      if (!sec.querySelector(".zoom-vp")) return;
      sec
        .querySelectorAll(".fragment")
        .forEach((f) => f.removeAttribute("data-fragment-index"));
    });
    Reveal.sync();

    Reveal.on("fragmentshown", maybeZoom);
    Reveal.on("fragmenthidden", maybeZoom);

    Reveal.on("slidechanged", (event) => {
      // reset any slide we left, and sync the incoming one (handles jumps)
      if (event.previousSlide) {
        event.previousSlide.style.transition = "none";
        event.previousSlide.style.transform = "";
      }
      if (event.currentSlide && event.currentSlide.querySelector(".zoom-vp")) {
        event.currentSlide.style.transition = "none";
        applyZoom(event.currentSlide);
      }
    });

    // sync the initial slide (handles loading mid-deck via URL hash)
    maybeZoom();
  }

  function waitForReveal() {
    if (typeof Reveal !== "undefined" && typeof Reveal.on === "function") {
      if (Reveal.isReady()) setup();
      else Reveal.on("ready", setup);
    } else {
      window.addEventListener("load", waitForReveal);
    }
  }
  waitForReveal();
})();
