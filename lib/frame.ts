// How big a product photo stands in its box on computers. The shop's photos carry very different amounts of white around the product, so the product itself is measured
// and scaled to the free space: under the offer buttons, or between them when the product is tall. Phones keep the plain fit.
type Box = [number, number, number, number]; // left, top, right, bottom, as parts of the photo
const seen = new Map<string, Box>(), S = 120;

/** Where the product is inside its photo. A photo with its own background counts as a whole. */
function inside(im: HTMLImageElement): Box {
  const k = im.currentSrc || im.src, had = seen.get(k); if (had) return had;
  let box: Box = [0, 0, 1, 1];
  try {
    const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d", { willReadFrequently: true })!; x.fillStyle = "#fff"; x.fillRect(0, 0, S, S); x.drawImage(im, 0, 0, S, S);
    const d = x.getImageData(0, 0, S, S).data, ink = (a: number, b: number) => { const i = (b * S + a) * 4; return Math.min(d[i], d[i + 1], d[i + 2]) < 240; }, cols = new Array(S).fill(0), rows = new Array(S).fill(0);
    for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) if (ink(a, b)) { cols[a]++; rows[b]++; }
    const ends = (l: number[]) => [l.findIndex(n => n > 1), S - 1 - [...l].reverse().findIndex(n => n > 1)], [l, r] = ends(cols), [t, b] = ends(rows); // one stray dot is not a product
    if (l >= 0 && t >= 0 && r > l && b > t) box = [l / S, t / S, (r + 1) / S, (b + 1) / S];
  } catch { /* cannot be read: keep the plain fit */ }
  seen.set(k, box); return box;
}

/** Puts every photo in the box at its best size. Safe to call again and again. */
export function frame(stage: HTMLElement | null | undefined) {
  const photo = stage?.querySelector<HTMLElement>(".photo"), shelf = photo?.querySelector<HTMLElement>(".shelf"); if (!photo || !shelf) return;
  const all = [...shelf.querySelectorAll<HTMLImageElement>("img")], W = photo.clientWidth, H = photo.clientHeight;
  if (!matchMedia("(min-width:861px)").matches) return all.forEach(im => { im.style.scale = im.style.translate = ""; });
  const tags = photo.querySelector<HTMLElement>(".tags"), cap = photo.querySelector<HTMLElement>(".cap"), tools = photo.querySelector<HTMLElement>(".tools"), edge = W * .06, shown = !!tags?.childElementCount;
  const icons = tools ? W - tools.offsetLeft + 6 : edge; // the heart and the magnifier, top right
  const under = Math.max(shown ? tags!.offsetTop + tags!.offsetHeight + 14 : 0, 64), beside = shown ? tags!.offsetLeft + Math.max(...[...tags!.children].map(t => (t as HTMLElement).offsetLeft + (t as HTMLElement).offsetWidth)) + 14 : 0, side = Math.max(beside, icons, edge), foot = Math.min(cap ? cap.offsetTop - 14 : H, H * .87);
  all.forEach((im, i) => {
    if (!im.complete || !im.naturalWidth) return;
    const n = all.length, gap = W * .02, cell = (W - 2 * edge - gap * (n - 1)) / n, [l, t, r, b] = inside(im), q = im.naturalWidth / im.naturalHeight;
    // The photo as it stands without help, then the product in it.
    const bw = im.offsetWidth, bh = im.offsetHeight, w = Math.min(bw, bh * q), h = w / q, px = shelf.offsetLeft + im.offsetLeft + bw / 2, base = parseFloat(getComputedStyle(im).objectPosition.split(" ")[1]) / 100, py = shelf.offsetTop + im.offsetTop + (bh - h) * base + h / 2;
    const pw = (r - l) * w, ph = (b - t) * h, spots = n > 1 ? [[edge + i * (cell + gap), under, cell, foot - under]] : [[edge, under, W - 2 * edge, foot - under], [side, H * .06, W - 2 * side, foot - H * .06]];
    const [k, s] = spots.map(s => [Math.min(s[2] / pw, s[3] / ph), s] as const).sort((a, b) => b[0] - a[0])[0];
    const oy = shelf.offsetTop + im.offsetTop + bh / 2, cx = px + ((l + r) / 2 - .5) * w * k, cy = oy + (py - oy + ((t + b) / 2 - .5) * h) * k; // scaling runs from the middle of the picture box
    im.style.scale = k.toFixed(4); im.style.translate = `${(s[0] + s[2] / 2 - cx).toFixed(1)}px ${((n > 1 ? s[1] + s[3] - ph * k / 2 : s[1] + s[3] / 2) - cy).toFixed(1)}px`;
  });
}

/** A single photo in a box of the description: the product, not its white edge, fills the box. Uses transform, because the entrance animation uses translate. */
export function snug(box: HTMLElement) {
  const im = box.querySelector("img"), name = box.querySelector<HTMLElement>(".pic-n"); if (!im) return;
  const go = () => {
    if (!im.naturalWidth || !box.clientWidth) return; const [l, t, r, b] = inside(im), q = im.naturalWidth / im.naturalHeight, bw = im.offsetWidth, bh = im.offsetHeight, w = Math.min(bw, bh * q), h = w / q, at = parseFloat(getComputedStyle(im).objectPosition.split(" ")[1]) / 100;
    const W = box.clientWidth, H = box.clientHeight, pad = Math.min(W, H) * .07, low = name ? name.offsetHeight + 24 : pad + 10, k = Math.min((W - 2 * pad) / ((r - l) * w), (H - pad - low) / ((b - t) * h), 2.4), rel = im.offsetParent === box ? 0 : 1, x0 = im.offsetLeft - rel * box.offsetLeft, y0 = im.offsetTop - rel * box.offsetTop;
    const px = ((l + r) / 2 - .5) * w, py = (bh - h) * at + h * (t + b) / 2 - bh / 2;
    im.style.transform = `translate(${(W / 2 - (x0 + bw / 2) - px * k).toFixed(1)}px, ${(pad + (H - pad - low) / 2 - (y0 + bh / 2) - py * k).toFixed(1)}px) scale(${k.toFixed(4)})`;
  };
  if (im.complete) go(); im.addEventListener("load", go); const ro = new ResizeObserver(go); ro.observe(box); return () => { im.removeEventListener("load", go); ro.disconnect(); };
}

/** The photos beside the overview stand on one line, as large as the width allows. More than three only when they stay large. */
export function row(box: HTMLElement) {
  const all = [...box.querySelectorAll("img")], go = () => {
    const ims = all.filter(i => i.naturalWidth); if (!box.clientWidth || !ims.length) return; ims.forEach(i => { i.style.display = ""; });
    const cs = getComputedStyle(box), W = box.clientWidth - 16, H = box.clientHeight - parseFloat(cs.paddingBottom) - 6, gap = W * .035;
    let l = ims.map((im, k) => { const [a, t, r, b] = inside(im); return { im, a, t, r, b, h: ims.length > 1 && k % 2 === 0 && k !== 2 ? H * .88 : H, q: ((r - a) * im.naturalWidth) / ((b - t) * im.naturalHeight) }; });
    const fit = () => Math.min(1, (W - gap * (l.length - 1)) / l.reduce((s, x) => s + x.q * x.h, 0)); while (l.length > 3 && fit() < .72) l = l.slice(0, -1); ims.slice(l.length).forEach(i => { i.style.display = "none"; });
    const s = fit(), wide = l.reduce((n, x) => n + x.q * x.h * s, 0) + gap * (l.length - 1); let x = (box.clientWidth - wide) / 2;
    for (const { im, a, t, r, b, h, q } of l) {
      im.style.transform = ""; const bw = im.offsetWidth, bh = im.offsetHeight, p = im.naturalWidth / im.naturalHeight, w = Math.min(bw, bh * p), ih = w / p, k = Math.min((h * s) / ((b - t) * ih), 6), rel = im.offsetParent === box, x0 = im.offsetLeft - (rel ? 0 : box.offsetLeft), y0 = im.offsetTop - (rel ? 0 : box.offsetTop), tw = q * h * s;
      const px = ((a + r) / 2 - .5) * w, py = bh / 2 - ih * (1 - b); // the product's middle and foot, from the middle of the photo
      im.style.transform = `translate(${(x + tw / 2 - (x0 + bw / 2) - px * k).toFixed(1)}px, ${(box.clientHeight - parseFloat(cs.paddingBottom) - (y0 + bh / 2) - py * k).toFixed(1)}px) scale(${k.toFixed(4)})`; x += tw + gap;
    }
  };
  all.forEach(i => i.addEventListener("load", go)); go(); const ro = new ResizeObserver(go); ro.observe(box); return () => { all.forEach(i => i.removeEventListener("load", go)); ro.disconnect(); };
}
