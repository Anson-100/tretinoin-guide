// GLSL for the two skin scenes. Both are a cutaway block of skin: a flat cut
// face at the front (the cross-section) and the skin surface receding behind it.
// World units: the view is always VIEW_H tall; width follows the canvas shape.

export const VIEW_H = 3.5;

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime, uPhase, uDark;
out vec4 outColor;

const float VIEW_H = ${VIEW_H.toFixed(1)};
const vec3 LIGHT = normalize(vec3(-0.45, 0.75, 0.6));
const float DEPTH = 1.5;   // how far back the block goes
const float TILT = 0.36;   // how much of the top we see

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.15;
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

struct Cell {
  float edge;   // distance to the cell wall, world units
  vec2 dir;     // direction to the nearest wall
  vec2 center;  // vector to the cell's center, world units
  vec2 id;
};

vec2 cellPoint(vec2 id, float jitter) {
  return vec2(0.5, 0.5 + 0.5 * mod(id.x, 2.0)) + jitter * (hash2(id) - 0.5);
}

// Packed rounded cells. p is in cell units, size is one cell in world units.
Cell cells(vec2 p, vec2 size, float jitter) {
  vec2 ip = floor(p), f = p - ip;
  float best = 1e9;
  vec2 mr = vec2(0), mg = vec2(0);
  for (int j = -2; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j);
    vec2 r = g + cellPoint(ip + g, jitter) - f;
    float d = dot(r, r);
    if (d < best) { best = d; mr = r; mg = g; }
  }
  float k = 42.0, sum = 0.0;
  vec2 dir = vec2(0);
  for (int j = -2; j <= 2; j++)
  for (int i = -1; i <= 1; i++) {
    if (i == 0 && j == 0) continue;
    vec2 g = mg + vec2(i, j);
    vec2 r = g + cellPoint(ip + g, jitter) - f;
    vec2 n = normalize(r - mr);
    vec2 nw = n / size;
    float len = length(nw);
    float e = dot(0.5 * (mr + r), n) / len;
    float w = exp(-k * e / min(size.x, size.y) * 0.34);
    sum += w;
    dir += w * nw / len;
  }
  Cell c;
  c.edge = -log(sum) / k * min(size.x, size.y) / 0.34;
  c.dir = dir / sum;
  c.center = mr * size;
  c.id = ip + mg;
  return c;
}

vec3 lit(vec3 base, vec3 n, float gloss) {
  float d = dot(n, LIGHT);
  float wrap = clamp(d * 0.6 + 0.4, 0.0, 1.0);
  vec3 shade = mix(base * base * vec3(0.72, 0.5, 0.52), base, smoothstep(0.0, 0.85, wrap));
  float s = pow(max(dot(n, normalize(LIGHT + vec3(0, 0, 1))), 0.0), 40.0);
  return shade * (0.82 + 0.3 * wrap) + s * gloss;
}

// Collagen: wavy ropes in several layers, back to front. amount 0..1 goes from
// a few short fragments to a full continuous weave.
vec3 collagen(vec3 bg, vec2 p, float amount, vec3 back, vec3 front, float thick) {
  vec3 col = bg;
  const int LAYERS = 7;
  for (int i = 0; i < LAYERS; i++) {
    float fi = float(i), depth = fi / float(LAYERS - 1);
    float ang = (hash(vec2(fi, 3.0)) - 0.5) * 0.5 + (mod(fi, 2.0) < 0.5 ? 0.24 : -0.24);
    vec2 q = rot(ang) * p + vec2(fi * 3.7, fi * 1.9);
    q.y += 0.055 * sin(q.x * 2.3 + fi * 2.0 + uTime * 0.12)
         + 0.022 * sin(q.x * 6.1 + fi * 5.0 - uTime * 0.17);
    float gap = mix(0.2, 0.34, depth);
    float row = floor(q.y / gap);
    vec2 key = vec2(row, fi * 17.0);
    float h = hash(key), h2 = hash(key + 5.5);
    float grow = clamp((amount * 1.35 + 0.42 - h) / 0.55, 0.0, 1.0);
    if (grow <= 0.0) continue;
    // Each rope is a chain of pieces that lengthen until they join up.
    float seg = q.x / mix(1.1, 1.9, h2) + h * 9.0 + h2 * 4.0;
    float reach = mix(0.0, 0.62, grow) * mix(0.72, 1.0, smoothstep(0.15, 0.8, amount));
    float along = abs(fract(seg) - 0.5);
    float taper = smoothstep(reach, reach - 0.16, along);
    float r = thick * gap * mix(0.26, 0.44, h2) * mix(0.72, 1.0, amount) * sqrt(max(taper, 0.0));
    float v = (fract(q.y / gap) - 0.5 - (h - 0.5) * 0.12) * gap;
    if (taper <= 0.0) continue;
    float px = VIEW_H / uRes.y;
    // Soft shadow on whatever is behind.
    float sh = 1.0 - smoothstep(r * 0.6, r + 0.09, abs(v + 0.035));
    col *= 1.0 - 0.34 * sh * taper;
    float a = smoothstep(px, -px, abs(v) - r);
    float t = clamp(v / max(r, 1e-4), -1.0, 1.0);
    vec3 n = normalize(vec3(sin(ang) * t, cos(ang) * t, sqrt(1.0 - t * t) + 0.15));
    float strands = sin((t * 1.15 + sin(q.x * 9.0 + h * 20.0) * 0.12) * 9.0 + q.x * 7.0 + h * 40.0);
    vec3 base = mix(back, front, depth * 0.85 + 0.15 * h2);
    base *= 0.94 + 0.09 * strands;
    vec3 c = lit(base, n, 0.22 * depth);
    col = mix(col, c, a * mix(0.75, 1.0, depth));
  }
  return col;
}

// Height of the skin surface at (x, depth). Each scene defines its own.
float surface(vec2 xz);

// Looks for the skin surface behind the cut edge. Returns depth, or -1 for air.
float findSurface(vec2 p) {
  float z = 0.0, stepZ = DEPTH / 44.0;
  for (int i = 0; i < 44; i++) {
    float nz = z + stepZ;
    if (surface(vec2(p.x, nz)) + nz * TILT > p.y) {
      for (int k = 0; k < 6; k++) {
        float m = 0.5 * (z + nz);
        if (surface(vec2(p.x, m)) + m * TILT > p.y) nz = m; else z = m;
      }
      return nz;
    }
    z = nz;
  }
  return -1.0;
}
vec3 surfaceNormal(vec2 xz) {
  float e = 0.012;
  return normalize(vec3(
    surface(xz - vec2(e, 0)) - surface(xz + vec2(e, 0)),
    2.0 * e,
    surface(xz - vec2(0, e)) - surface(xz + vec2(0, e))).xyz * vec3(1, 1, -1));
}
// The far end of the block melts into the page.
float farFade(float z, float x, float w) {
  return 1.0 - smoothstep(DEPTH * 0.45, DEPTH * 0.98, z + 0.1 * sin(x * 2.0));
}

// Tiny loose dead cells tumbling off the surface. rate: how many are free.
vec4 flakes(vec4 col, vec2 p, float w, float rate, float size, vec3 tint) {
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float cyc = uPhase * 0.22 + hash(vec2(fi, 1.0)) * 7.0;
    float life = fract(cyc), turn = floor(cyc);
    vec2 key = vec2(fi, turn);
    if (hash(key + 3.1) > rate) continue;
    float z = hash(key + 9.0) * 0.5;
    float x = (hash(key) - 0.5) * w;
    float up = life * life * 0.75 + life * 0.12;
    vec2 c = vec2(x + 0.16 * sin(life * 4.0 + fi) * life + life * 0.12,
                  surface(vec2(x, z)) + z * TILT + up);
    vec2 d = rot(fi + life * (hash(key + 2.0) - 0.5) * 7.0) * (p - c);
    float flat_ = 0.28 + 0.6 * abs(sin(life * 5.0 + fi * 2.0));
    float s = size * (0.6 + 0.7 * hash(key + 4.0));
    vec2 e = d / vec2(s, s * flat_);
    // Irregular plate: a few random straight sides, slightly rounded.
    float r = length(e) * 0.75;
    for (int k = 0; k < 5; k++) {
      float an = (float(k) + 0.7 * hash(key + float(k) + 20.0)) * 1.2566;
      r = max(r, dot(e, vec2(cos(an), sin(an))) * (0.95 + 0.4 * hash(key + float(k) + 30.0)));
    }
    float px = VIEW_H / uRes.y / (s * flat_);
    float a = smoothstep(1.0 + px, 1.0 - px, r)
            * smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.5, 1.0, life));
    vec3 c3 = lit(tint, normalize(vec3(e * 0.55, 1.0)), 0.18);
    c3 = mix(c3, c3 * 0.8, smoothstep(0.7, 1.0, r));
    col = mix(col, vec4(c3, 1.0), a * 0.95);
  }
  return col;
}

// Colors are premultiplied by alpha from here on.
void finish(vec3 col, float a) {
  col = mix(col, col * vec3(0.86, 0.84, 0.85), uDark);
  outColor = vec4(clamp(col, 0.0, a), a);
}
`;

// ---------------------------------------------------------------------------
// Cell turnover
// ---------------------------------------------------------------------------
export const TURNOVER = `${COMMON}
uniform float uCling;  // 1 = dead cells pile up on the surface
uniform float uClear;  // 0 = clogged pore and deep line, 1 = both gone
uniform float uSpeed;

float W;
float poreX() { return -0.235 * W; }
float lineX(float z) { return 0.25 * W + 0.09 * sin(z * 2.6) + 0.03 * sin(z * 7.0); }
float ease(float t) { return t * t * (3.0 - 2.0 * t); }

float creaseDepth() { return mix(0.05, 0.42, 1.0 - ease(uClear)); }
// s: 0 at the surface, 1 where the fold has faded out inside the skin.
float crease(vec2 q, float s) {
  float lx = q.x - lineX(q.y);
  float wide = mix(0.09, 0.12, 1.0 - ease(uClear)) + 0.3 * s;
  return creaseDepth() * (1.0 - s) * (1.0 - s) * exp(-(sqrt(lx * lx + 0.0009 + 0.03 * s) - 0.03) / wide);
}
float surface(vec2 q) {
  float sick = 1.0 - ease(uClear);
  float h = 2.5 + 0.025 * sin(q.x * 2.1 + 1.0) + 0.02 * sin(q.y * 3.0 + q.x);
  // Pimple.
  vec2 d = vec2(q.x - poreX(), q.y * 1.1);
  float r2 = dot(d, d);
  h += 0.2 * sick * exp(-r2 / 0.075);
  // Open pore: a small dimple.
  h -= 0.1 * (1.0 - sick) * exp(-r2 / 0.008);
  // Fine line.
  float lx = abs(q.x - lineX(q.y));
  h -= crease(q, 0.0);
  h += 0.035 * sick * exp(-pow((lx - 0.27) / 0.14, 2.0));
  return h;
}
// Dead cells that didn't let go: ragged patches of lifted scales.
// Returns the scale's tilt (xy), how much is covered (z) and edge shadow (w).
vec4 crust(vec2 q) {
  vec4 sum = vec4(0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 size = mix(vec2(0.2, 0.17), vec2(0.13, 0.11), fi);
    vec2 g = rot(0.5 + fi) * q + 0.05 * vec2(noise(q * 9.0), noise(q * 9.0 + 4.0));
    Cell c = cells(g / size + 30.0 + fi * 9.0, size, 0.95);
    float h = hash(c.id + 11.0);
    float patchy = noise((q + c.center) * vec2(2.1, 2.6) + 5.0) + 0.35 * (h - 0.5);
    float on = smoothstep(0.42, 0.46, patchy) * smoothstep(0.002, 0.02, c.edge);
    vec2 tilt = (vec2(h, hash(c.id + 21.0)) - 0.5) * 0.8;
    tilt += c.dir * smoothstep(0.03, 0.0, c.edge) * 0.8;
    float gloom = smoothstep(0.42, 0.46, patchy) * smoothstep(0.0, 0.012, c.edge) * smoothstep(0.04, 0.012, c.edge);
    sum = mix(sum, vec4(tilt, 1.0, 0.0), on);
    sum.w = max(sum.w * (1.0 - on * 0.5), gloom * 0.8);
  }
  return sum;
}
// Scales curling up along the cut edge, seen from the side.
vec4 rim(vec4 col, vec2 p, float top) {
  if (p.y < top - 0.08 || p.y > top + 0.3) return col;
  float px = VIEW_H / uRes.y;
  for (int k = 0; k < 2; k++)
  for (int i = -1; i <= 1; i++) {
    float fk = float(k), wide = mix(0.27, 0.19, fk);
    vec2 key = vec2(floor(p.x / wide + fk * 0.4) + float(i), fk + 60.0);
    float h = hash(key), h2 = hash(key + 3.0);
    if (h2 > 0.72) continue;
    float cx = (key.x + 0.5 - fk * 0.4 + (h - 0.5) * 0.4) * wide;
    float side = h < 0.5 ? -1.0 : 1.0, len = wide * 0.62;
    float ground = surface(vec2(cx, 0.0));
    float slope = (surface(vec2(cx + 0.03, 0.0)) - surface(vec2(cx - 0.03, 0.0))) / 0.06;
    float u = (p.x - cx) * side / len + 0.5;           // 0 = attached end, 1 = free end
    float lift = (0.03 + 0.1 * h2) * uCling;
    float y = ground + slope * (p.x - cx) + 0.004 + lift * u * abs(u) + 0.012 * fk;
    float th = 0.017 * sqrt(max(0.0, 1.0 - pow(abs(u * 2.0 - 1.0), 4.0))) * uCling;
    float d = abs(p.y - y) - th;
    float a = smoothstep(px, -px, d) * step(0.001, th);
    float v = clamp((p.y - y) / max(th, 1e-4), -1.0, 1.0);
    vec3 c = mix(vec3(0.60, 0.48, 0.37), vec3(0.88, 0.77, 0.62), 0.5 + 0.5 * v) * (0.9 + 0.2 * h);
    col = mix(col, vec4(c, 1.0), a);
  }
  return col;
}float baseLine(float x) {
  return 0.72 + 0.075 * sin(x * 4.6 + 0.6) + 0.03 * sin(x * 9.7)
       - 0.36 * exp(-pow((x - poreX()) / 0.3, 2.0));
}
float poreWidth(float y, float top) {
  float t = clamp((y - 0.72) / (top - 0.72), 0.0, 1.0);
  float open = 0.045 + 0.085 * pow(t, 5.0) + 0.02 * exp(-pow((t - 0.12) / 0.14, 2.0));
  float full = 0.085 + 0.055 * sin(t * 3.0) + 0.02 * pow(t, 6.0);
  float w = mix(full, open, ease(uClear));
  return w * smoothstep(0.0, 0.07, t) * mix(1.0, smoothstep(1.0, 0.93, t) * 0.75 + 0.25, 1.0 - uClear);
}

vec3 crossSection(vec2 p, float top) {
  float px = VIEW_H / uRes.y;
  float base = baseLine(p.x);
  float sick = 1.0 - ease(uClear);
  float dx = p.x - poreX() - 0.012 * sin(p.y * 7.0);
  float inflame = sick * exp(-(dx * dx + pow((p.y - 1.75) * 0.62, 2.0)) / 0.16);
  vec3 col;

  if (p.y < base) {
    // Dermis
    float deep = clamp((base - p.y) / 0.8, 0.0, 1.0);
    vec3 bg = mix(vec3(0.86, 0.55, 0.55), vec3(0.66, 0.34, 0.39), deep);
    col = collagen(bg, p * 1.7 + 11.0, mix(0.22, 0.95, ease(uClear)),
                   vec3(0.84, 0.55, 0.56), vec3(0.99, 0.82, 0.77), 0.85);
    col = mix(col, bg, 0.22);
    float m = base - p.y;
    col *= 1.0 - 0.35 * exp(-m / 0.05);
    col = mix(col, vec3(0.99, 0.78, 0.76), smoothstep(0.022, 0.008, m) * 0.8);
  } else {
    // The fold spreads out and fades with depth, so deep cells stay round.
    float fade = clamp((top - p.y) / 1.0, 0.0, 1.0);
    float flat_ = top + crease(vec2(p.x, 0.0), 0.0);
    float H = flat_ - base;
    float q = (p.y + crease(vec2(p.x, 0.0), fade) - base) / H;
    float w = poreWidth(p.y, top);
    float a = abs(dx);
    // Columns of cells bend around the pore instead of being cut by it.
    float bent = p.x;
    if (a > w) bent = p.x - sign(dx) * w * exp(-(a - w) / 0.22);
    vec2 size = vec2(0.205, H / (7.4 + 60.0 * pow(q, 6.0)));
    vec2 g = vec2(bent / 0.205 + 40.0, 7.4 * q + 8.571 * pow(q, 7.0) - uPhase + 4000.0);
    Cell c = cells(g, size, 0.62);
    float qc = clamp(q + c.center.y / H, 0.0, 1.0);   // color by the cell's own height
    float rnd = hash(c.id + 2.0);
    float dead = smoothstep(0.74, 0.86, qc);
    float half_ = 0.5 * min(size.x, size.y);

    vec3 young = vec3(0.90, 0.47, 0.53), mid = vec3(0.98, 0.70, 0.66),
         old = vec3(0.99, 0.83, 0.70), horn = vec3(0.96, 0.85, 0.66),
         stale = vec3(0.70, 0.59, 0.47);
    vec3 body = mix(young, mid, smoothstep(0.02, 0.4, qc));
    body = mix(body, old, smoothstep(0.42, 0.78, qc));
    body = mix(body, horn, dead);
    body = mix(body, stale, uCling * smoothstep(0.9, 0.985, qc) * 0.85);
    body *= 0.95 + 0.1 * rnd;

    // A few cells carry a blue tint so the eye can follow one all the way up.
    float traced = step(0.5, float(mod(c.id.x, 7.0) == 3.0 && mod(c.id.y + c.id.x, 9.0) < 0.5));
    body = mix(body, vec3(0.22, 0.65, 0.93), traced * mix(0.9, 0.7, dead));

    // Pillow-shaped cells, lit from the upper left.
    float rim = clamp(c.edge / (half_ * 0.8), 0.0, 1.0);
    float slope = (1.0 - rim) * mix(1.25, 0.8, dead);
    vec3 n = normalize(vec3(c.dir * slope, 0.75));
    vec3 cell = lit(body, n, mix(0.3, 0.14, dead));
    // Light glows through the soft middle.
    cell += vec3(0.09, 0.035, 0.03) * rim * (1.0 - dead);
    cell *= 0.965 + 0.07 * noise(p * 60.0 + c.id * 3.0);

    // Nucleus, fades as the cell dies.
    float alive = 1.0 - smoothstep(0.55, 0.8, qc);
    vec2 nd = (c.center + (hash2(c.id + 7.0) - 0.5) * 0.02) / (vec2(0.056, 0.056 * clamp(size.y / 0.2, 0.35, 1.15)) * (0.65 + 0.35 * alive));
    float nr = length(nd);
    vec3 nuc = mix(vec3(0.62, 0.22, 0.42), vec3(0.10, 0.36, 0.66), traced);
    nuc = lit(nuc * (0.9 + 0.25 * noise(p * 90.0)), normalize(vec3(-nd * 0.9, 0.7)), 0.35);
    cell = mix(cell, cell * 0.82, alive * smoothstep(1.5, 0.9, nr) * 0.6);
    cell = mix(cell, nuc, alive * smoothstep(1.08, 0.92, nr) * 0.9);

    // Space between cells.
    float gapW = mix(0.007, 0.0025, dead);
    vec3 between = mix(vec3(0.70, 0.29, 0.35), vec3(0.72, 0.53, 0.36), dead);
    between = mix(between, vec3(0.42, 0.31, 0.23), uCling * smoothstep(0.88, 1.0, q));
    col = mix(between, cell, smoothstep(gapW - px, gapW + px * 1.5, c.edge));

    col = mix(col, col * vec3(1.02, 0.62, 0.58) + vec3(0.07, 0.0, 0.0), inflame * 0.75);
    col *= 1.0 - 0.25 * exp(-(p.y - base) / 0.05);

    // Pore
    float bottom = 0.72;
    if (p.y > bottom - 0.12) {
      float d = a - w;
      col *= 1.0 - 0.4 * exp(-max(d, 0.0) / 0.035) * smoothstep(bottom - 0.02, bottom + 0.1, p.y);
      float in_ = smoothstep(px, -px, d) * step(bottom, p.y);
      if (in_ > 0.0) {
        float t = clamp(dx / max(w, 1e-3), -1.0, 1.0);
        vec3 lumen = mix(vec3(0.50, 0.20, 0.24), vec3(0.86, 0.52, 0.49),
                         smoothstep(bottom, top, p.y)) * (0.72 + 0.4 * abs(t));
        // Packed oil and dead cells, pushed up and out as the pore clears.
        float lift = uClear * 1.5;
        // Waxy oil with dead cells stirred through it.
        vec2 m = vec2(dx, p.y - lift);
        float swirl = fbm(m * vec2(16.0, 9.0) + 2.0 * fbm(m * 7.0));
        vec3 plug = mix(vec3(0.84, 0.67, 0.38), vec3(0.98, 0.89, 0.62), smoothstep(0.25, 0.7, swirl));
        Cell k = cells(rot(0.35) * m / vec2(0.1, 0.055) + 60.0, vec2(0.1, 0.055), 0.95);
        float chip = step(0.52, hash(k.id)) * smoothstep(0.004, 0.004 + 2.5 * px, k.edge);
        plug = mix(plug, vec3(0.70, 0.55, 0.38) + 0.12 * hash(k.id + 4.0), chip * 0.75);
        plug = mix(plug, vec3(1.0, 0.95, 0.77), smoothstep(top - 0.3, top - 0.04, p.y) * 0.9);
        plug = lit(plug, normalize(vec3(t * 0.95, 0.15 + (swirl - 0.5) * 0.5, 0.75)), 0.3);        float there = smoothstep(bottom + lift - 0.02, bottom + lift + 0.12, p.y) * (1.0 - smoothstep(0.75, 1.0, uClear));
        col = mix(col, mix(lumen, plug, there), in_);
      }
    }
  }
  // Bright cut edge along the top.
  col += vec3(0.16, 0.13, 0.1) * smoothstep(0.03, 0.0, top - p.y) * (1.0 - 0.7 * uCling);
  return col;
}

void main() {
  float px = VIEW_H / uRes.y;
  W = VIEW_H * uRes.x / uRes.y;
  vec2 p = vec2(gl_FragCoord.x / uRes.y * VIEW_H - 0.5 * W, gl_FragCoord.y * px);
  float top = surface(vec2(p.x, 0.0));
  float sick = 1.0 - ease(uClear);
  vec4 col = vec4(0);

  if (p.y > top - px) {
    float z = findSurface(p);
    if (z >= 0.0) {
      vec2 q = vec2(p.x, z);
      vec3 n = surfaceNormal(q);
      vec4 cr = uCling > 0.001 ? crust(q) * uCling : vec4(0);
      // Fine natural skin texture.
      Cell s = cells(vec2(p.x / 0.15 + 30.0, z / 0.13 + 30.0), vec2(0.15, 0.13), 0.9);
      n = normalize(n + vec3(s.dir.x, 0.0, -s.dir.y) * 0.22 * (1.0 - smoothstep(0.0, 0.035, s.edge))
                      + vec3(cr.x, 0.0, -cr.y));
      vec3 skin = mix(vec3(0.97, 0.73, 0.62), vec3(1.0, 0.80, 0.70), uClear);
      skin = mix(skin, vec3(0.80, 0.68, 0.56), cr.z * 0.8);
      skin *= 1.0 - 0.45 * cr.w;
      vec2 d = vec2(p.x - poreX(), z * 1.1);
      float r = length(d);
      skin = mix(skin, vec3(0.88, 0.30, 0.27), sick * exp(-r * r / 0.12) * 0.85);
      skin = mix(skin, vec3(0.99, 0.93, 0.70), sick * smoothstep(0.17, 0.1, r));
      skin = mix(skin, vec3(0.50, 0.22, 0.22), (1.0 - sick) * smoothstep(0.13, 0.05, r) * 0.85);
      vec3 v = vec3(n.x, n.y, n.z);
      vec3 L = normalize(vec3(-0.55, 0.62, 0.35));
      float diff = clamp(dot(v, L) * 0.75 + 0.35, 0.0, 1.0);
      vec3 c = mix(skin * skin * vec3(0.7, 0.48, 0.48), skin, smoothstep(0.1, 0.8, diff)) * (0.8 + 0.28 * diff);
      float gl = pow(max(dot(v, normalize(L + vec3(0.1, 0.35, 1.0))), 0.0), mix(14.0, 34.0, uClear));
      c += gl * mix(0.06, 0.34, uClear) * smoothstep(0.1, 0.25, r);
      float lx = abs(p.x - lineX(z));
      c *= 1.0 - 0.45 * sick * exp(-lx * lx / 0.002);
      col = vec4(clamp(c, 0.0, 1.0), 1.0) * farFade(z, p.x, W);
    }
  }
  col = flakes(col, p, W, mix(0.75, 0.3, uCling), mix(0.045, 0.085, uCling),
               mix(vec3(0.98, 0.88, 0.72), vec3(0.76, 0.65, 0.52), uCling));
  float inside = smoothstep(px, -px, p.y - top);
  if (inside > 0.0) col = mix(col, vec4(crossSection(p, top), 1.0), inside);
  if (uCling > 0.01) col = rim(col, p, top);
  finish(col.rgb, col.a);
}`;