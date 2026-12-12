#!/usr/bin/env node
// BITHAWK: a decorative terminal show. No network, no sign-in, no files read or written.
//   npm run bithawk            the opening, then a flock of hawks around the BITHAWK banner
//   npm run dev                plays it for a few seconds (`--splash`), leaves the banner, then starts the app
//   npm run bithawk -- lua     opens one effect by name: chim, lua, ham, sao, cuc quang, tu dien...
// Keys: `m` opens the menu (arrows choose, Enter opens), `q` quits. Any key skips the opening.

const NIGHT = [7, 10, 26];
const WHITE = [236, 241, 255];
const DIM = [104, 118, 168];
const AMBER = [242, 176, 75];
const GREEN = [72, 224, 150];
const NEON = [
  [34, 211, 238],
  [79, 124, 255],
  [179, 107, 255],
  [255, 95, 162],
  [242, 176, 75],
  [34, 211, 238],
];

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t)));
/** A colour on the neon loop, `p` going round 0..1. */
const neon = (p) => {
  const at = (((p % 1) + 1) % 1) * (NEON.length - 1);
  return mix(NEON[Math.floor(at)], NEON[Math.floor(at) + 1], at % 1);
};
const pick = (text) => text[Math.floor(Math.random() * text.length)];
const GLYPHS = '01<>[]{}/\\|=+*-:;#%&ABCDEFHKX';
/** A pseudo-random number fixed for (x, y), so each cell has its own rhythm that holds between frames. */
const noise = (x, y = 0) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1;

/* ───────────────────────── Canvas ───────────────────────── */

class Screen {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.cells = Array.from({ length: width * height }, () => ({ ch: ' ', fg: WHITE, bg: NIGHT }));
  }
  put(x, y, ch, fg = WHITE, bg) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const cell = this.cells[y * this.width + x];
    cell.ch = ch;
    cell.fg = fg;
    if (bg) cell.bg = bg;
  }
  at(x, y) {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? undefined : this.cells[y * this.width + x];
  }
  text(x, y, text, fg = WHITE) {
    [...text].forEach((ch, i) => this.put(x + i, y, ch, typeof fg === 'function' ? fg(i) : fg));
  }
  center(y, text, fg) {
    this.text(Math.floor((this.width - [...text].length) / 2), y, text, fg);
  }
  box(x, y, w, h, title, t) {
    const edge = (i, j) => neon((i + j * 2) / 90 - t * 0.12);
    for (let i = 1; i < w - 1; i++) {
      this.put(x + i, y, '─', edge(i, 0));
      this.put(x + i, y + h - 1, '─', edge(i, h));
    }
    for (let j = 1; j < h - 1; j++) {
      this.put(x, y + j, '│', edge(0, j));
      this.put(x + w - 1, y + j, '│', edge(w, j));
    }
    this.put(x, y, '╭', edge(0, 0));
    this.put(x + w - 1, y, '╮', edge(w, 0));
    this.put(x, y + h - 1, '╰', edge(0, h));
    this.put(x + w - 1, y + h - 1, '╯', edge(w, h));
    if (title) this.text(x + 2, y, ` ${title} `, WHITE);
  }
}

/* ───────────────────────── Banner ───────────────────────── */

const LETTERS = {
  B: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██████╔╝', '╚═════╝ '],
  I: ['██╗', '██║', '██║', '██║', '██║', '╚═╝'],
  T: ['████████╗', '╚══██╔══╝', '   ██║   ', '   ██║   ', '   ██║   ', '   ╚═╝   '],
  H: ['██╗  ██╗', '██║  ██║', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  W: ['██╗    ██╗', '██║    ██║', '██║ █╗ ██║', '██║███╗██║', '╚███╔███╔╝', ' ╚══╝╚══╝ '],
  K: ['██╗  ██╗', '██║ ██╔╝', '█████╔╝ ', '██╔═██╗ ', '██║  ██╗', '╚═╝  ╚═╝'],
};
const LOGO = Array.from({ length: 6 }, (_, row) => [...'BITHAWK'].map((c) => LETTERS[c][row]).join(''));
const LOGO_WIDTH = [...LOGO[0]].length;

/** Drifting gradient with a shine sweeping across. `shown` decides which cells have appeared. */
function drawLogo(screen, top, t, shown = () => true) {
  if (screen.width < LOGO_WIDTH + 2) {
    screen.center(top + 2, 'B I T H A W K', (i) => neon(i / 26 - t * 0.25));
    return;
  }
  const left = Math.floor((screen.width - LOGO_WIDTH) / 2);
  const shine = ((t * 34) % (LOGO_WIDTH + 70)) - 12;
  LOGO.forEach((line, y) => {
    [...line].forEach((ch, x) => {
      if (ch === ' ') return;
      const state = shown(x, y);
      if (!state) return;
      if (state === 'noise') return screen.put(left + x, top + y, pick(GLYPHS), mix(neon(x / 70), WHITE, 0.4));
      let color = neon(x / 90 + y / 40 - t * 0.18);
      if (ch !== '█') color = mix(color, NIGHT, 0.42);
      color = mix(color, WHITE, 1 - Math.abs(x - y * 1.6 - shine) / 5);
      screen.put(left + x, top + y, ch, color);
    });
  });
}

/* ───────────────────────── Folded-paper hawk ───────────────────────── */

/* The same folded faces as the app's logo (frontend/src/components/Hawk.tsx). */
const FACES = [
  [
    [3.5, 8.5],
    [12.8, 12],
    [7.5, 14.7],
  ],
  [
    [7.5, 14.7],
    [12.8, 12],
    [12.2, 16.8],
  ],
  [
    [12.8, 12],
    [16, 13.8],
    [12.2, 16.8],
  ],
  [
    [12.8, 12],
    [16, 7.5],
    [16, 13.8],
  ],
  [
    [16, 7.5],
    [19.2, 12],
    [16, 13.8],
  ],
  [
    [19.2, 12],
    [16, 13.8],
    [19.8, 16.8],
  ],
  [
    [12.2, 16.8],
    [16, 13.8],
    [16, 25.5],
  ],
  [
    [19.2, 12],
    [28.5, 8.5],
    [24.5, 14.7],
  ],
  [
    [19.2, 12],
    [24.5, 14.7],
    [19.8, 16.8],
  ],
  [
    [19.8, 16.8],
    [16, 13.8],
    [16, 25.5],
  ],
];
const SHADES = [
  [255, 255, 255],
  [214, 228, 255],
  [160, 188, 250],
  [255, 255, 255],
  [225, 234, 254],
  [150, 176, 246],
  [108, 142, 238],
  [196, 214, 252],
  [134, 164, 244],
  [92, 124, 228],
];

const inside = (x, y, points) =>
  points.reduce((hit, [ax, ay], i) => {
    const [bx, by] = points[(i + points.length - 1) % points.length];
    return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
  }, false);

/** A hawk `rows` lines tall, drawn with half cells. `t`: seconds since the faces flew in; `flap`: wing beat, -1..1. */
function drawHawk(screen, left, top, rows, t, tint = 0, flap = 0) {
  const width = Math.round(rows * 2.74);
  const height = rows * 2;
  const pieces = FACES.map((points, i) => {
    const p = clamp((t - i * 0.08) / 0.5);
    const far = (1 - p) ** 3;
    const angle = (i / FACES.length) * Math.PI * 2;
    const moved = points.map(([x, y]) => [
      x + Math.cos(angle) * 17 * far,
      y + Math.sin(angle) * 13 * far + (flap * 4 * Math.abs(x - 16)) / 12.5,
    ]);
    return p > 0 ? { points: moved, shade: SHADES[i] } : null;
  }).filter(Boolean);
  const shine = ((t * 16) % 70) - 10;
  const colorAt = (i, j) => {
    const x = 3 + ((i + 0.5) * 26) / width;
    const y = 7 + ((j + 0.5) * 19) / height;
    const face = pieces.find(({ points }) => inside(x, y, points));
    if (!face) return null;
    const color = tint ? mix(face.shade, neon(x / 40 - t * 0.2), tint) : face.shade;
    return mix(color, WHITE, (1 - Math.abs(x + y - shine) / 2.5) * 0.9);
  };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < width; x++) {
      const upper = colorAt(x, y * 2);
      const lower = colorAt(x, y * 2 + 1);
      const cell = screen.at(left + x, top + y);
      if (!cell || (!upper && !lower)) continue;
      /* The half outside the hawk keeps the colour already there. */
      screen.put(left + x, top + y, '▀', upper ?? (cell.ch === '▀' ? cell.fg : cell.bg), lower ?? cell.bg);
    }
  }
}

/* ───────────────────────── Character rain ───────────────────────── */

function drawRain(screen, t, strength = 1, tone = (x) => neon(x / screen.width)) {
  if (strength <= 0) return;
  for (let x = 0; x < screen.width; x++) {
    const length = 6 + Math.floor(noise(x, 1) * 14);
    const head = ((t * (12 + noise(x, 2) * 22) + noise(x, 3) * 60) % (screen.height + length + 8)) - 4;
    for (let k = 0; k < length; k++) {
      const y = Math.floor(head - k);
      if (y < 0 || y >= screen.height) continue;
      const fade = (1 - k / length) * strength;
      const color = k === 0 ? mix(NIGHT, WHITE, strength) : mix(NIGHT, tone(x), fade);
      screen.put(x, y, GLYPHS[Math.floor(noise(x + Math.floor(t * 9), y) * GLYPHS.length)], color);
    }
  }
}

/* ───────────────────────── Opening ───────────────────────── */

const BOOT = ['Gấp đôi cánh giấy', 'Đánh thức chim ưng', 'Pha mực neon', 'Nạp độ ngầu'];
const INTRO_SECONDS = 7;

function drawIntro(screen, t) {
  const hawkRows = clamp(screen.height - 17, 7, 17);
  const top = Math.max(0, Math.floor((screen.height - hawkRows - 15) / 2));
  const logoTop = top + hawkRows + 1;

  drawRain(screen, t, clamp((2.6 - t) / 0.8));
  drawLogo(screen, logoTop, t, (x, y) => {
    const lock = 0.5 + noise(x, y) * 1.4;
    return t > lock ? true : t > lock - 0.45 ? 'noise' : false;
  });
  if (t > 2.1) drawHawk(screen, Math.floor((screen.width - Math.round(hawkRows * 2.74)) / 2), top, hawkRows, t - 2.1);

  const tagline = 'NHÌN XA HƠN. BAY CAO HƠN.';
  screen.center(logoTop + 7, tagline.slice(0, Math.max(0, Math.floor((t - 2.9) * 30))).padEnd(tagline.length), AMBER);

  const barWidth = 24;
  const left = Math.floor((screen.width - 52) / 2);
  BOOT.forEach((label, i) => {
    const p = clamp((t - 3.7 - i * 0.6) / 0.55);
    if (p === 0) return;
    const y = logoTop + 9 + i;
    screen.text(left, y, p < 1 ? '⋯' : '✓', p < 1 ? AMBER : GREEN);
    screen.text(left + 2, y, label, WHITE);
    for (let x = 0; x < barWidth; x++) {
      screen.put(
        left + 22 + x,
        y,
        x < p * barWidth ? '━' : '─',
        x < p * barWidth ? neon(x / 40 - t * 0.3) : mix(NIGHT, DIM, 0.6),
      );
    }
    screen.text(left + 47, y, `${String(Math.round(p * 100)).padStart(3)}%`, p < 1 ? DIM : GREEN);
  });
}

/* ───────────────────────── Menu screen ───────────────────────── */

const MENU = [
  'Mưa ký tự',
  'Pháo hoa',
  'Quét radar',
  'Bay xuyên sao',
  'Lửa neon',
  'Cực quang',
  'Đường hầm',
  'Đàn chim ưng',
  'Tự diễn',
  'Thoát',
];
const AUTO = MENU.length - 2;
const EXIT = MENU.length - 1;
const menuColumns = (width) => (width >= 92 ? 5 : width >= 56 ? 3 : 2);
const two = (n) => String(n).padStart(2, '0');
const BLOCKS = ' ▁▂▃▄▅▆▇█';

function drawDashboard(screen, t, chosen) {
  const { width, height } = screen;
  /* Tall enough: the hawk flies above the banner. */
  const hasHawk = height >= 34;
  const logoTop = hasHawk ? 10 : height >= 30 ? 3 : 1;

  /* A few twinkles behind. */
  for (let i = 0; i < Math.floor((width * height) / 90); i++) {
    const glow = (Math.sin(t * (1 + noise(i, 5) * 2) + i) + 1) / 2;
    screen.put(Math.floor(noise(i, 7) * width), Math.floor(noise(i, 9) * height), '·', mix(NIGHT, DIM, glow));
  }
  drawLogo(screen, logoTop, t);
  if (hasHawk) drawHawk(screen, Math.floor((width - 22) / 2), 1 + Math.round((Math.sin(t * 2) + 1) / 2), 8, 9 + t);

  const wide = width >= 74;
  const boxWidth = wide ? 35 : Math.min(width - 2, 54);
  const boxTop = logoTop + 8;
  const left = Math.floor((width - (wide ? boxWidth * 2 + 2 : boxWidth)) / 2);
  /* A short window drops the two panels so the menu still fits. */
  const compact = height < 27;

  if (!compact) {
    const now = new Date();
    screen.box(left, boxTop, boxWidth, 8, 'TRẠM CHIM ƯNG', t);
    screen.text(left + 3, boxTop + 1, 'Giờ', DIM);
    screen.text(
      left + 16,
      boxTop + 1,
      `${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`,
      WHITE,
    );
    screen.text(left + 3, boxTop + 2, 'Đã bay', DIM);
    screen.text(left + 16, boxTop + 2, `${two(Math.floor(t / 60))}:${two(Math.floor(t % 60))}`, WHITE);
    [
      ['Độ cao', 0.62 + 0.3 * Math.sin(t * 0.9)],
      ['Tốc độ', 0.55 + 0.4 * Math.sin(t * 1.7 + 2)],
      ['Độ ngầu', 1],
    ].forEach(([label, value], row) => {
      const y = boxTop + 4 + row;
      screen.text(left + 3, y, label, DIM);
      const bar = boxWidth - 24;
      for (let x = 0; x < bar; x++)
        screen.put(left + 16 + x, y, x < value * bar ? '■' : '·', x < value * bar ? neon(x / 34 - t * 0.2) : DIM);
      screen.text(
        left + boxWidth - 6,
        y,
        `${String(Math.round(value * 100)).padStart(3)}%`,
        value === 1 ? AMBER : WHITE,
      );
    });

    if (wide) {
      const x0 = left + boxWidth + 2;
      screen.box(x0, boxTop, boxWidth, 8, 'SÓNG CHIM ƯNG', t + 1);
      const rows = 6;
      for (let x = 0; x < boxWidth - 4; x++) {
        const level =
          clamp(
            0.5 +
              0.28 * Math.sin(t * 3.1 + x * 0.55) +
              0.22 * Math.sin(t * 5.3 - x * 0.93) +
              (noise(x, Math.floor(t * 8)) - 0.5) * 0.2,
            0.04,
            1,
          ) *
          rows *
          8;
        for (let r = 0; r < rows; r++) {
          const part = Math.round(clamp(level - r * 8, 0, 8));
          if (part) screen.put(x0 + 2 + x, boxTop + rows - r, BLOCKS[part], neon(x / 60 + r / 14 - t * 0.15));
        }
      }
    }
  }

  const menuTop = compact ? logoTop + 8 : boxTop + 9;
  const columns = menuColumns(width);
  const slot = 18;
  const menuLeft = Math.floor((width - columns * slot) / 2);
  /* With only two rows, leave a line between them. */
  const gap = columns === 5 ? 2 : 1;
  MENU.forEach((item, i) => {
    const on = i === chosen;
    const label = on ? `❯ ${item} ❮` : item;
    const pad = Math.floor((slot - 1 - label.length) / 2);
    const text = label.padStart(pad + label.length).padEnd(slot - 1);
    [...text].forEach((ch, k) =>
      screen.put(
        menuLeft + (i % columns) * slot + k,
        menuTop + Math.floor(i / columns) * gap,
        ch,
        on ? NIGHT : DIM,
        on ? neon(k / 30 - t * 0.3) : undefined,
      ),
    );
  });
  const hintTop = menuTop + (Math.ceil(MENU.length / columns) - 1) * gap + 2;
  screen.center(hintTop, '← ↑ ↓ → chọn   Enter mở   q thoát', DIM);
  screen.center(hintTop + 1, 'Chỉ để trình diễn: không mạng, không đăng nhập.', mix(NIGHT, DIM, 0.75));
}

/* ───────────────────────── Effects ───────────────────────── */

/** Two stacked pixels per cell, for twice the vertical detail. */
function paintPixels(screen, colorAt) {
  for (let y = 0; y < screen.height; y++) {
    for (let x = 0; x < screen.width; x++) screen.put(x, y, '▀', colorAt(x, y * 2), colorAt(x, y * 2 + 1));
  }
}
const step = (value, steps) => Math.round(value * steps) / steps;

/** The banner in one colour with a shadow, to stand out on a bright scene. */
function drawStamp(screen, top) {
  if (screen.width < LOGO_WIDTH + 2) return screen.center(top + 2, 'B I T H A W K', WHITE);
  const left = Math.floor((screen.width - LOGO_WIDTH) / 2);
  LOGO.forEach((line, y) => {
    [...line].forEach((ch, x) => {
      const cell = ch === ' ' ? undefined : screen.at(left + x, top + y);
      if (!cell) return;
      const under = mix(cell.fg, cell.bg, 0.5);
      screen.put(left + x, top + y, ch, ch === '█' ? WHITE : NIGHT, under);
    });
  });
}

function drawMatrix(screen, t) {
  drawRain(screen, t, 1);
  drawLogo(screen, Math.floor(screen.height / 2) - 3, t);
}

let sparks = [];
function drawFireworks(screen, t, dt) {
  const { width, height } = screen;
  if (Math.random() < dt * 2.6 || (sparks.length === 0 && t < 0.2)) {
    sparks.push({
      x: width * (0.12 + Math.random() * 0.76),
      y: height,
      vx: (Math.random() - 0.5) * 6,
      vy: -(height * (0.85 + Math.random() * 0.35)),
      life: 0.75,
      rocket: true,
      color: neon(Math.random()),
    });
  }
  const born = [];
  for (const s of sparks) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += height * (s.rocket ? 0.9 : 0.55) * dt;
    if (s.rocket && s.life <= 0) {
      for (let i = 0; i < 70; i++) {
        const angle = (i / 70) * Math.PI * 2 + Math.random() * 0.2;
        const speed = (i % 2 ? 0.55 : 1) * height * (0.35 + Math.random() * 0.15);
        born.push({
          x: s.x,
          y: s.y,
          vx: Math.cos(angle) * speed * 2,
          vy: Math.sin(angle) * speed,
          life: 0.9 + Math.random() * 0.7,
          color: i % 3 ? s.color : mix(s.color, WHITE, 0.6),
        });
      }
    }
  }
  sparks = [...sparks.filter((s) => s.life > 0), ...born];
  for (const s of sparks) {
    if (s.rocket) {
      screen.put(s.x, s.y, '^', WHITE);
      screen.put(s.x, s.y + 1, '│', AMBER);
    } else {
      screen.put(s.x, s.y, s.life > 0.8 ? '✦' : s.life > 0.4 ? '*' : '·', mix(NIGHT, s.color, s.life));
    }
  }
}

function drawRadar(screen, t) {
  const cx = screen.width / 2;
  const cy = (screen.height - 1) / 2;
  const radius = Math.min(cy - 1, cx / 2 - 2);
  const sweep = (t * 2.2) % (Math.PI * 2);
  for (let y = 0; y < screen.height; y++) {
    for (let x = 0; x < screen.width; x++) {
      const dx = (x - cx) / 2;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > radius + 0.5) continue;
      const behind = (sweep - Math.atan2(dy, dx) + Math.PI * 4) % (Math.PI * 2);
      const glow = clamp(1 - behind / 1.6);
      const ring = [1, 0.66, 0.33].some((r) => Math.abs(d - radius * r) < 0.42);
      if (glow > 0.02)
        screen.put(x, y, behind < 0.09 ? '█' : glow > 0.55 ? '▓' : glow > 0.25 ? '▒' : '░', mix(NIGHT, GREEN, glow));
      if (ring) screen.put(x, y, '·', mix(DIM, GREEN, 0.3 + glow));
      else if ((Math.abs(dx) < 0.3 || Math.abs(dy) < 0.3) && glow < 0.02) screen.put(x, y, '·', mix(NIGHT, DIM, 0.6));
    }
  }
  for (let i = 0; i < 9; i++) {
    const angle = noise(i, 11) * Math.PI * 2;
    const d = radius * (0.2 + noise(i, 13) * 0.75);
    const age = (sweep - angle + Math.PI * 4) % (Math.PI * 2);
    screen.put(cx + Math.cos(angle) * d * 2, cy + Math.sin(angle) * d, '◆', mix(NIGHT, AMBER, 1 - age / 5));
  }
}

function drawWarp(screen, t) {
  const { width, height } = screen;
  const reach = Math.max(width / 2, height);
  for (let i = 0; i < Math.floor((width * height) / 11); i++) {
    const angle = noise(i, 21) * Math.PI * 2;
    const z = (noise(i, 23) + t * (0.28 + noise(i, 22) * 0.6)) % 1;
    const tone = mix(neon(noise(i, 24)), WHITE, 0.4);
    /* Each streak leans the way its star flies. */
    const streak = '─╲│╱'[Math.round(angle / (Math.PI / 4)) % 4];
    for (let k = 9; k >= 0; k--) {
      const near = z - k * 0.017;
      if (near <= 0.12) continue;
      const r = near ** 2.3 * reach + 1;
      const head = k === 0 ? (near > 0.72 ? '●' : near > 0.45 ? '✦' : '·') : streak;
      screen.put(
        width / 2 + Math.cos(angle) * r * 2,
        height / 2 + Math.sin(angle) * r,
        head,
        mix(NIGHT, k === 0 ? mix(tone, WHITE, 0.5) : tone, clamp(near * 2) * (1 - k / 11)),
      );
    }
  }
}

const FLAME = [NIGHT, [58, 14, 62], [150, 26, 88], [232, 62, 60], [247, 140, 44], [255, 208, 90], [255, 244, 200]];
function drawFire(screen, t) {
  const height = screen.height * 2;
  paintPixels(screen, (x, y) => {
    const up = (height - y) / height;
    /* Tongues of flame: each column rises and falls while the body sways. */
    const bent = x + Math.sin(y * 0.19 + t * 6) * 2.4 + Math.sin(y * 0.07 - t * 3) * 3;
    const reach =
      0.42 +
      0.17 * Math.sin(bent * 0.19 + t * 3.1) +
      0.13 * Math.sin(bent * 0.43 - t * 4.3) +
      0.09 * Math.sin(bent * 0.89 + t * 7.7);
    const spark = noise(x + Math.floor(t * 14) * 7, y) - 0.5;
    const heat = clamp(((reach - up) / reach) * 1.5 + spark * 0.16);
    const at = step(heat, 16) * (FLAME.length - 1);
    const low = Math.min(FLAME.length - 2, Math.floor(at));
    return mix(FLAME[low], FLAME[low + 1], at - low);
  });
  drawLogo(screen, Math.max(1, Math.floor(screen.height * 0.12)), t);
}

function drawAurora(screen, t) {
  const { width, height } = screen;
  paintPixels(screen, (x, y) => {
    const wave =
      Math.sin(x / 11 + t * 1.3) +
      Math.sin(y / 7 - t) +
      Math.sin((x + y) / 13 + t * 0.7) +
      Math.sin(Math.hypot(x - width / 2, y - height) / 8 - t * 2);
    return mix(neon(step(wave / 8 + 0.5 + t * 0.05, 24)), NIGHT, 0.18);
  });
  drawStamp(screen, Math.floor(height / 2) - 3);
}

function drawTunnel(screen, t) {
  const cx = screen.width / 2 + Math.sin(t * 0.9) * screen.width * 0.08;
  const cy = screen.height + Math.cos(t * 0.7) * screen.height * 0.12;
  paintPixels(screen, (x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d < 2) return NIGHT;
    const depth = 110 / d + t * 3;
    const tile = (Math.floor(depth) + Math.floor((Math.atan2(y - cy, x - cx) / Math.PI) * 8 + t * 0.8)) & 1;
    return mix(NIGHT, neon(Math.floor(depth) / 9), step(clamp(d / (screen.height * 1.1)) * (tile ? 1 : 0.3), 10));
  });
}

/* Sharp peaks: two saw waves added up. */
const zig = (u) => 1 - Math.abs((((u % 1) + 1) % 1) * 2 - 1);
const ridge = (x, gap) => 0.65 * zig(x / gap) + 0.35 * zig(x / (gap * 0.37) + 0.3);
const DAWN = [
  [7, 10, 30],
  [20, 34, 92],
  [44, 84, 207],
  [130, 150, 236],
  [255, 178, 170],
  [255, 214, 150],
];

function drawFlock(screen, t) {
  const { width } = screen;
  const height = screen.height * 2;
  const sunX = width * 0.72;
  const sunY = height * 0.6;
  paintPixels(screen, (x, y) => {
    if (y > height * 0.96 - ridge(x + t * 9, 41) * height * 0.22) return [11, 20, 51];
    if (y > height * 0.86 - ridge(x + 17 + t * 3.5, 63) * height * 0.3) return [44, 70, 150];
    const sun = Math.hypot(x - sunX, y - sunY) / (height * 0.13);
    if (sun < 1) return [255, 236, 190];
    const at = step(clamp(y / (height * 0.85)), 28) * (DAWN.length - 1);
    const low = Math.min(DAWN.length - 2, Math.floor(at));
    return mix(mix(DAWN[low], DAWN[low + 1], at - low), [255, 220, 160], step(clamp(1.9 - sun), 6) * 0.45);
  });
  for (let i = 0; i < Math.floor(width / 3); i++) {
    const x = Math.floor(noise(i, 31) * width);
    const y = Math.floor(noise(i, 33) * screen.height * 0.25);
    const cell = screen.at(x, y);
    if (cell) screen.put(x, y, '·', mix(cell.bg, WHITE, (Math.sin(t * 2 + i) + 1) / 2), cell.bg);
  }
  const tall = screen.height;
  const logoTop = Math.max(1, Math.round(tall * 0.07));
  /* The hawks stay below the banner so it is always readable. */
  const low = logoTop + 10;
  const room = Math.max(1, tall - low - 6);
  [
    [0.05, 0.3, 14],
    [0.95, 0.04, 9],
    [0.45, 0.62, 9],
    [0.7, 0.8, 8],
    [0.0, 0.55, 7],
    [0.55, 0.25, 6],
  ].forEach(([y, offset, speed], i) => {
    const rows = Math.max(3, Math.round(tall * (i === 0 ? 0.24 : 0.12)));
    const span = width + rows * 3;
    const x = ((offset * width + t * speed) % span) - rows * 2.74;
    const top = low + room * Math.min(y, 0.75);
    drawHawk(
      screen,
      Math.round(x),
      Math.round(top + Math.sin(t * 1.4 + i * 2) * 1.2),
      rows,
      9 + t,
      0,
      Math.sin(t * 6 + i * 1.7),
    );
  });
  drawLogo(screen, logoTop, t);
  screen.center(logoTop + 7, 'NHÌN XA HƠN. BAY CAO HƠN.', AMBER);
}

/* Same order as MENU. */
const EFFECTS = [drawMatrix, drawFireworks, drawRadar, drawWarp, drawFire, drawAurora, drawTunnel, drawFlock];
/* Where the opening leads. */
const MAIN = EFFECTS.indexOf(drawFlock);
const AUTO_SECONDS = 7;

function drawEffect(screen, index, t, dt) {
  const isAuto = index === 'auto';
  const current = isAuto ? Math.floor(t / AUTO_SECONDS) % EFFECTS.length : index;
  const local = isAuto ? t % AUTO_SECONDS : t;
  EFFECTS[current](screen, local, dt);
  /* A dark backing keeps captions readable on bright scenes. */
  const label = (y, text) => {
    const left = Math.floor((screen.width - [...text].length) / 2);
    [...text].forEach((ch, i) => screen.put(left + i, y, ch, WHITE, NIGHT));
  };
  if (local < 1.8) label(1, `  ${MENU[current]}  `);
  if (current === MAIN && !isAuto) {
    if (local < 4) label(screen.height - 1, ' m: thêm hiệu ứng   q: thoát ');
  } else if (local < 2.5 || !isAuto) label(screen.height - 1, ' phím bất kỳ để quay lại ');
}

/* ───────────────────────── Terminal output ───────────────────────── */

const trueColor =
  /truecolor|24bit/i.test(process.env.COLORTERM ?? '') ||
  Boolean(process.env.WT_SESSION) ||
  /iTerm|vscode|WezTerm|ghostty/.test(process.env.TERM_PROGRAM ?? '') ||
  (process.env.TERM_PROGRAM === 'Apple_Terminal' &&
    Number.parseInt(process.env.TERM_PROGRAM_VERSION ?? '0', 10) >= 460);
const cube = (v) => Math.round((v / 255) * 5);
const paint = (layer, [r, g, b]) =>
  trueColor ? `\x1b[${layer};2;${r};${g};${b}m` : `\x1b[${layer};5;${16 + 36 * cube(r) + 6 * cube(g) + cube(b)}m`;

/* Near colours are merged and a code is sent only when it changes, so the terminal has less to read. */
const soften = (color) => color.map((v) => Math.min(255, Math.round(v / 10) * 10));
const toLines = (screen) =>
  Array.from({ length: screen.height }, (_, y) => {
    let line = '';
    let lastFg = '';
    let lastBg = '';
    for (let x = 0; x < screen.width; x++) {
      const { ch, fg, bg } = screen.cells[y * screen.width + x];
      const back = paint(48, soften(bg));
      if (back !== lastBg) line += lastBg = back;
      /* A blank needs no text colour. */
      if (ch !== ' ') {
        const front = paint(38, soften(fg));
        if (front !== lastFg) line += lastFg = front;
      }
      line += ch;
    }
    return line;
  });

/** The banner alone, on the terminal's own background: what stays above the server logs. */
function plainBanner(columns) {
  if (columns < LOGO_WIDTH + 2) return `\n  ${paint(38, neon(0))}BITHAWK\x1b[0m\n`;
  const lines = LOGO.map((line, y) => {
    const letters = [...line].map((ch, x) => {
      if (ch === ' ') return ch;
      const color = neon(x / 90 + y / 40);
      /* The outline of each letter is dimmer than its face. */
      return paint(38, ch === '█' ? color : mix(color, NIGHT, 0.42)) + ch;
    });
    return `  ${letters.join('')}\x1b[0m`;
  });
  return `\n${lines.join('\n')}\n`;
}

const SPLASH_SECONDS = 4;

/**
 * The short opening of `npm run dev`: the flock flies, then only the banner stays above the server logs, which could
 * not scroll under a running animation. Anything going wrong must not stop the project from starting.
 */
function splash() {
  const out = process.stdout;
  /* Piped or in CI: stay quiet. */
  if (!out.isTTY || process.env.CI || process.env.TERM === 'dumb') return;
  const keys = process.stdin;
  const started = performance.now();
  let drawn = [];
  let left = false;

  const leave = (code) => {
    if (left) return;
    left = true;
    try {
      if (keys.isTTY) keys.setRawMode(false);
    } catch {}
    out.write('\x1b[0m\x1b[?7h\x1b[?25h\x1b[?1049l');
    if (code === 0) console.log(plainBanner(out.columns || 80));
    process.exit(code);
  };

  process.on('uncaughtException', () => leave(0));
  process.on('SIGINT', () => leave(130));
  process.on('SIGTERM', () => leave(0));
  process.on('SIGHUP', () => leave(0));
  out.write('\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[2J');
  out.on('resize', () => {
    drawn = [];
    out.write('\x1b[2J');
  });
  if (keys.isTTY) {
    keys.setRawMode(true);
    /* Ctrl-C stops the whole command; any other key skips ahead. */
    keys.on('data', (data) => leave(data.toString().includes('\x03') ? 130 : 0));
  }

  setInterval(() => {
    const t = (performance.now() - started) / 1000;
    if (t >= SPLASH_SECONDS) return leave(0);
    if (out.writableNeedDrain) return;
    const screen = new Screen(out.columns || 80, out.rows || 24);
    drawFlock(screen, t);
    const caption = ' Đang khởi động dự án... phím bất kỳ để bỏ qua ';
    const captionLeft = Math.floor((screen.width - caption.length) / 2);
    [...caption].forEach((ch, i) => screen.put(captionLeft + i, screen.height - 1, ch, WHITE, NIGHT));
    let frame = '';
    toLines(screen).forEach((line, y) => {
      if (line !== drawn[y]) frame += `\x1b[${y + 1};1H${line}`;
      drawn[y] = line;
    });
    if (frame) out.write(`\x1b[?2026h${frame}\x1b[?2026l`);
  }, 60);
}

function main() {
  if (process.argv[2] === '--splash') return splash();
  const out = process.stdout;
  if (!out.isTTY || !process.stdin.isTTY) {
    console.log('Hãy chạy trong một cửa sổ terminal: npm run bithawk');
    return;
  }
  /* An argument opens the effect whose name contains it, accents aside. */
  const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
  const wanted = MENU.findIndex(
    (item, i) => i < EXIT && process.argv[2] && plain(item).includes(plain(process.argv[2])),
  );
  let scene = wanted < 0 ? 'intro' : wanted === AUTO ? 'auto' : wanted;
  let chosen = Math.max(0, wanted);
  let since = performance.now();
  let before = since;
  let drawn = [];
  let exited = false;
  const go = (next) => {
    scene = next;
    since = performance.now();
    sparks = [];
  };
  const quit = () => {
    if (exited) return;
    exited = true;
    try {
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
    } catch {}
    out.write('\x1b[0m\x1b[?7h\x1b[?25h\x1b[?1049l');
    console.log('Hẹn gặp lại, chim ưng đã về tổ.');
    process.exit(0);
  };

  out.write('\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[2J');
  process.stdin.setRawMode(true);
  process.stdin.on('data', (data) => {
    const key = data.toString();
    const lower = key.toLowerCase();
    if (lower === 'q' || key.includes('\x03')) return quit();
    if (scene === 'intro') return go(MAIN);
    if (scene === MAIN && lower !== 'm') return;
    if (scene !== 'home') {
      if (scene === MAIN) chosen = MAIN;
      return go('home');
    }
    const cols = menuColumns(out.columns || 80);
    const move = {
      '\x1b[C': 1,
      '\x1b[D': -1,
      '\x1b[B': cols,
      '\x1b[A': -cols,
      '\t': 1,
    }[key];
    if (move) chosen = (chosen + move + MENU.length) % MENU.length;
    if (key === '\r' || key === '\n') return chosen === EXIT ? quit() : go(chosen === AUTO ? 'auto' : chosen);
  });
  out.on('resize', () => {
    drawn = [];
    out.write('\x1b[2J');
  });
  process.on('SIGINT', quit);
  process.on('SIGTERM', quit);
  process.on('SIGHUP', quit);

  setInterval(() => {
    /* Skip a frame while the terminal is still reading the last one. */
    if (out.writableNeedDrain) return;
    const now = performance.now();
    const t = (now - since) / 1000;
    const dt = Math.min(0.1, (now - before) / 1000);
    before = now;
    if (scene === 'intro' && t > INTRO_SECONDS) return go(MAIN);

    const screen = new Screen(out.columns || 80, out.rows || 24);
    if (scene === 'intro') drawIntro(screen, t);
    else if (scene === 'home') drawDashboard(screen, t, chosen);
    else drawEffect(screen, scene, t, dt);

    /* Only changed lines are redrawn, so nothing flickers. */
    let frame = '';
    toLines(screen).forEach((line, y) => {
      if (line !== drawn[y]) frame += `\x1b[${y + 1};1H${line}`;
      drawn[y] = line;
    });
    if (frame) out.write(`\x1b[?2026h${frame}\x1b[?2026l`);
  }, 60);
}

main();
