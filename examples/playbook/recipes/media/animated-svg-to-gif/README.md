---
slug: animated-svg-to-gif
title: Turn a CSS-animated SVG into a GIF, frame by exact frame
group: media
kind: media
status: proven
source: brain-kit scripts/render-demo-gif.cjs (generalized to take arguments)
evidence:
  - docs/assets/demo.gif in brain-kit, the README hero, was made by the original script
  - this version run on 2026-12-28 on brain-kit's demo.svg, 19 animations, 180 frames, GIF built
tools: [playwright, Chrome, ffmpeg]
env: [NODE_PATH]
updated: 2026-12-28
---

# Animated SVG to GIF

For the places that do not render an animated SVG, such as npm's README page or a social post. It
does not record the screen. It pauses every animation and sets the clock for each frame, so a slow
machine gives the same frames as a fast one.

## Run it

```bash
mkdir frames
node src/svg-frames.cjs anim.svg frames 900 372 18 10     # width height seconds fps
ffmpeg -framerate 10 -i frames/f%04d.png -vf palettegen=stats_mode=diff:max_colors=128 pal.png
ffmpeg -framerate 10 -i frames/f%04d.png -i pal.png -lavfi paletteuse=dither=none:diff_mode=rectangle -loop 0 out.gif
```

## Files

- `src/svg-frames.cjs`: SVG in, numbered PNG frames out.

## Gotchas

- **A normal screenshot of an infinite animation hangs, or comes out empty.** Turning animations off
  resets the infinite ones to their first frame. Pause them and set `currentTime` instead.
- **GIF is 256 colours.** Two passes with a generated palette, and no dithering for flat colour,
  keep text sharp and the file small.
- **The GIF goes stale when the SVG changes.** Nothing links the two, so render again in the same
  commit.

## Adapting it

- Size, length and frame rate are arguments. Make the length one full loop, or the GIF will jump.
- It renders the dark theme. Change `colorScheme` for the light one.
- `NODE_PATH` must point at a `node_modules` that has Playwright, unless your project has it.
