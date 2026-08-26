-- zoom-vp.lua
-- Quarto RevealJS extension: zoom with viewpoint.
--
-- Instead of moving elements on screen, the viewpoint (camera) zooms and
-- pans between elements as you step through fragments. All behavior is
-- driven by classes/attributes handled in zoom.js:
--
--   [text]{.zoom-vp}                          zoom to element (pure camera step)
--   [text]{.fragment .zoom-vp}                reveal and zoom in one step
--   []{.zoom-vp .zoom-reset}                  zoom back out to the full slide
--   []{.zoom-vp zoom-to="#id"}                zoom to another element by selector
--   []{.zoom-vp zoom-rect="x, y, w, h"}       zoom to a rect in slide coordinates

function Meta(meta)
  if quarto.doc.is_format("revealjs") then
    quarto.doc.add_html_dependency({
      name    = "revealjs-zoom-vp",
      version = "0.1.0",
      scripts = { "zoom-vp.js" },
    })
  end
  return meta
end
