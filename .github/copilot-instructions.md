# Copilot Instructions

## Content is pure Markdown

Pages in `src/` must stay plain Markdown with no inline HTML, classes, or attribute syntax. Styled designs come from each page's layout (`home.njk`, `timeline.njk`, `projects.njk`, `contact.njk`), which passes the rendered Markdown through the matching filter in `lib/designs.js` to produce the markup `src/css/style.css` expects. The Markdown conventions are documented in `README.md`; when adding a design, add a filter and layout rather than HTML in the content.

## Deployment

`.github/workflows/deploy.yml` deploys only when a push changes a path in its `on.push.paths` list. When adding a file or directory the build depends on (for example, a new config file or data directory), add it to that list and to the matching sentence in `README.md`.

## Experience timeline (`src/about.md`)

Each entry is a `### ![Logo](/img/Logo.png) Name *dates*` heading, which the `timeline` filter turns into an `<li class="timeline-item">` inside an `<ol class="timeline">`, with the logo as an `<img class="timeline-logo">` in the header's `<h3>`. Its dot's color and vertical position come from a per-logo rule in `src/css/style.css`, keyed by the image filename:

```css
.timeline-item:has(img[src$="/Intel.png"]) { --timeline-dot: #0068b5; --timeline-dot-y: 0.576; }
```

When adding or replacing a timeline logo, add or update its rule. Don't use inline styles. If several entries share a logo, they share its rule.

- `--timeline-dot` is the logo's main brand color, taken from the image itself: the fill colors in an SVG, or the most common saturated pixel color in a raster image. If that color is nearly black, use the logo's most distinctive accent color.
- `--timeline-dot-y` is the logo's alpha-weighted vertical center of mass, as a fraction of its height (0 = top, 1 = bottom), rounded to three decimals. This aligns the dot with the logo's visual weight rather than its bounding box. Measure it; don't tune it by eye.

To measure the center of mass, serve the site, open the Experience page, and run this in the browser console:

```js
const seen = new Set();
for (const el of document.querySelectorAll('.timeline-logo')) {
  if (seen.has(el.src)) continue;
  seen.add(el.src);
  const H = 400, W = Math.round(H * el.naturalWidth / el.naturalHeight);
  const ctx = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
  ctx.drawImage(el, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  let sum = 0, ySum = 0;
  for (let i = 3; i < d.length; i += 4) { sum += d[i]; ySum += d[i] * (Math.floor(i / 4 / W) + 0.5); }
  console.log(new URL(el.src).pathname, (ySum / sum / H).toFixed(3));
}
```

Don't reintroduce fixed pixel or `rem` offsets for the timeline line or markers. The line is a single `.timeline::before` that ends at the last marker via CSS anchor positioning, and bullets are centered on their first line with the `lh` unit.
