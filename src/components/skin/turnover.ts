import type { Scene } from "./SkinCanvas";

// Cell turnover, drawn flat and simple. Cells are born at the bottom, rise,
// flatten, and leave from the top. Sizes are CSS pixels.
//   cling: 1 = dead cells pile up on the surface, 0 = they float off
//   clear: 0 = pore clogged into a pimple, 1 = pore open

const HEIGHT = 384;
const BASE = 332; // top of the base layer
const LIVE_H = 43; // height of a young cell
const FLAT_H = 13; // height of a dead one
const TOP = 8; // rows a cell rises before it reaches the surface
const PILE = 4; // rows of dead cells that stay stuck

type RGB = [number, number, number];
const YOUNG: RGB = [255, 181, 158];
const MIDDLE: RGB = [255, 200, 174];
const OLD: RGB = [255, 219, 192];
const DEAD: RGB = [255, 234, 212];
const STUCK: RGB = [176, 178, 198];
const BLUE: RGB = [84, 190, 250];

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const css = (c: RGB) => `rgb(${c.map(Math.round).join(" ")})`;
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

// How tall a cell is after rising `u` rows, and how high that puts it.
const heightAt = (u: number) =>
  lerp(LIVE_H, FLAT_H, ease(clamp((u - 2.6) / 3.2)));
const STEP = 0.05;
const RISE = [0];
for (let i = 1; i <= TOP / STEP; i++) {
  RISE.push(RISE[i - 1] + heightAt((i - 0.5) * STEP) * STEP);
}
const riseAt = (u: number) => {
  if (u < 0) return u * LIVE_H;
  if (u > TOP) return RISE[RISE.length - 1] + (u - TOP) * FLAT_H;
  const i = clamp(u / TOP) * (RISE.length - 1);
  const k = Math.min(Math.floor(i), RISE.length - 2);
  return lerp(RISE[k], RISE[k + 1], i - k);
};
const SURFACE = BASE - RISE[RISE.length - 1];

const colorAt = (u: number): RGB => {
  if (u < 3) return mix(YOUNG, MIDDLE, u / 3);
  if (u < 5) return mix(MIDDLE, OLD, (u - 3) / 2);
  return mix(OLD, DEAD, clamp((u - 5) / 2));
};

function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  turn: number,
  color: RGB,
  alpha: number,
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(turn);
  const fill = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  fill.addColorStop(0, css(mix(color, [255, 255, 255], 0.2)));
  fill.addColorStop(1, css(color));
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(h / 2, 18));
  ctx.fill();
  ctx.restore();
}

export const drawTurnover: Scene = (ctx, { w }, v, dark) => {
  const cols = Math.max(4, Math.round(w / 60));
  const colW = w / cols;
  const poreCol = Math.floor(cols * 0.3);
  const poreX = (poreCol + 0.5) * colW;
  const blueCol = Math.min(cols - 2, Math.floor(cols * 0.65));
  const cling = ease(clamp(v.cling));
  const clogged = 1 - ease(clamp(v.clear * 1.5));
  const wall = dark ? "#b98673" : "#f9c7b2";

  // Healthy glow above clean skin
  const glow = 1 - cling;
  if (glow > 0) {
    const light = ctx.createLinearGradient(0, SURFACE, 0, SURFACE - 40);
    light.addColorStop(0, `rgb(255 205 150 / ${(dark ? 0.2 : 0.38) * glow})`);
    light.addColorStop(1, "rgb(255 205 150 / 0)");
    ctx.fillStyle = light;
    ctx.fillRect(0, SURFACE - 40, w, 40);
  }

  // Skin
  ctx.fillStyle = dark ? "#4a3831" : "#fff3ec";
  ctx.fillRect(0, SURFACE, w, HEIGHT - SURFACE);

  // Cells that have reached the top are drawn last, over everything.
  const loose: (() => void)[] = [];
  for (let c = 0; c < cols; c++) {
    if (c === poreCol) continue;
    const clock = v.phase + (c % 2) * 0.5 + hash(c + 3) * 0.24;
    for (let n = Math.ceil(clock - TOP - PILE); n <= Math.floor(clock); n++) {
      const u = clock - n;
      const seed = hash(n * 7.31 + c * 3.7);
      const blue = c === blueCol && n % (TOP + PILE) === 0;
      const x = (c + 0.5) * colW;
      const color = blue ? BLUE : colorAt(u);

      if (u <= TOP) {
        // Each cell exactly fills its row, so the stack never overlaps.
        const h = riseAt(u + 0.5) - riseAt(u - 0.5);
        const y = BASE + FLAT_H / 2 - (riseAt(u + 0.5) + riseAt(u - 0.5)) / 2;
        const grow = lerp(0.6, 1, ease(clamp((u + 0.1) / 1.1)));
        const sway = Math.sin(v.time * 1.1 + c * 1.7 + n) * 0.8;
        const wide = lerp(colW - 6, colW - 3, clamp((u - 3) / 3));
        pill(ctx, x + sway, y, wide * grow, (h - 3.5) * grow, 0, color, 1);
        const nucleus = 1 - ease(clamp((u - 2.6) / 2));
        if (nucleus > 0) {
          ctx.fillStyle = "rgb(255 255 255)";
          ctx.globalAlpha = 0.7 * nucleus;
          ctx.beginPath();
          ctx.arc(x + sway, y, 6.5 * grow * lerp(0.5, 1, nucleus), 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        continue;
      }

      const past = u - TOP;
      // On tretinoin: lifts off and drifts away.
      const free = clamp(past / 2.2);
      const freeY = SURFACE + 6 - 84 * free * (0.4 + 0.6 * free);
      const freeX = x + free * 34 * (seed - 0.3);
      // Untreated: stays put in a messy heap.
      const stuckY = SURFACE + 6 - past * 13;
      const stuckX = x + (seed - 0.5) * 16;
      const stay = 1 - ease(clamp((past - PILE + 0.8) / 0.8));
      const dull = mix(color, STUCK, clamp(past * 1.5) * (blue ? 0.25 : 1));
      loose.push(() =>
        pill(
          ctx,
          lerp(freeX, stuckX, cling * clamp(past * 2)),
          lerp(freeY, stuckY, cling),
          (colW - 3) * lerp(1 - 0.35 * free, 0.92, cling),
          lerp(FLAT_H - 3.5, 13, cling),
          lerp(free * (seed - 0.5) * 1.6, (seed - 0.5) * 0.34, cling) *
            clamp(past * 2),
          dull,
          lerp(1 - ease(free), stay, cling),
        ),
      );
    }
  }

  // Base layer: new cells come out from behind it.
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  ctx.lineTo(0, BASE);
  for (let x = 0; x <= w + 6; x += 6) {
    ctx.lineTo(x, BASE + 4 * Math.sin((x / colW) * Math.PI + v.time * 0.5));
  }
  ctx.lineTo(w, HEIGHT);
  ctx.fill();

  // Pore: a pocket lined with the same skin.
  const half = lerp(colW * 0.27, colW * 0.36, clogged);
  const floor = BASE - 22;
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.roundRect(poreX - colW / 2 + 1, SURFACE, colW - 2, HEIGHT - SURFACE, [
    8, 8, 0, 0,
  ]);
  ctx.fill();
  ctx.fillStyle = dark ? "#2c221e" : "#eaa78f";
  ctx.beginPath();
  ctx.roundRect(poreX - half, SURFACE - 1, half * 2, floor - SURFACE, [
    0,
    0,
    half,
    half,
  ]);
  ctx.fill();

  // The clog: the same dead cells, stacked inside. They leave top first.
  const room = floor - SURFACE - 12;
  const count = Math.floor(room / 15);
  for (let i = 0; i < count; i++) {
    const order = (count - 1 - i) / count;
    const out = ease(clamp(v.clear * 2 - order));
    const y = floor - 14 - i * 15;
    const goal = SURFACE - 60;
    pill(
      ctx,
      poreX + (hash(i + 5) - 0.5) * 5 + out * out * 26 * (hash(i + 9) - 0.5),
      lerp(y, goal, out),
      half * 2 - (i === 0 ? 14 : 5),
      13,
      (hash(i + 1) - 0.5) * lerp(0.3, 1.4, out),
      STUCK,
      1 - ease(clamp((out - 0.75) / 0.25)),
    );
  }

  for (const paint of loose) paint();

  // Pimple
  if (clogged > 0.01) {
    const r = colW * 0.86;
    const beat = 1 + 0.025 * Math.sin(v.time * 2.2);
    const tall = 46 * clogged * beat;
    ctx.fillStyle = "#fb9a8a";
    ctx.beginPath();
    ctx.moveTo(poreX - r, SURFACE + 3);
    ctx.bezierCurveTo(
      poreX - r * 0.55, SURFACE + 2,
      poreX - r * 0.6, SURFACE - tall,
      poreX, SURFACE - tall,
    );
    ctx.bezierCurveTo(
      poreX + r * 0.6, SURFACE - tall,
      poreX + r * 0.55, SURFACE + 2,
      poreX + r, SURFACE + 3,
    );
    ctx.fill();
    // Soft shine
    ctx.fillStyle = `rgb(255 255 255 / ${0.45 * clogged})`;
    ctx.beginPath();
    ctx.ellipse(poreX - r * 0.2, SURFACE - tall * 0.74, 9, 5 * clogged, -0.5, 0, 7);
    ctx.fill();
  }
};