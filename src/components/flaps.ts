import { symbols } from "./symbols";
import { columns, rows } from "./layout";

const reel = " ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!?.,%#&+-";
const colors = [
  "#c44c35",
  "#dc8537",
  "#e7bb55",
  "#429171",
  "#4289bd",
  "#865ba4",
];
type Glyph = string | number;

function sequence(from: string, to: string, index: number) {
  const symbols: Glyph[] = [from];
  const start = Math.floor(Math.random() * reel.length);
  const count = 6 + Math.floor(Math.random() * 10);
  for (let j = 0; j < count; j++) symbols.push(reel[(start + j) % reel.length]);
  if (Math.random() < 0.55) symbols.splice(5, 0, index % colors.length, 5);
  symbols.push(to);
  return symbols;
}

// Reuse painted glyphs while the board size and loaded font stay the same.
const atlases = new WeakMap<
  HTMLCanvasElement,
  {
    key: string;
    face: ReturnType<typeof faceCache>;
  }
>();

function faceCache(width: number, height: number, fontSize: number) {
  const cache = new Map<Glyph, HTMLCanvasElement>();
  return (glyph: Glyph) => {
    const cached = cache.get(glyph);
    if (cached) return cached;
    const face = document.createElement("canvas");
    face.width = width;
    face.height = height;
    const ctx = face.getContext("2d")!;
    ctx.fillStyle = typeof glyph === "number" ? colors[glyph] : "#262729";
    ctx.fillRect(0, 0, width, height);
    const light = ctx.createLinearGradient(0, 0, 0, height);
    light.addColorStop(0, "#0006");
    light.addColorStop(0.14, "#ffffff08");
    light.addColorStop(0.49, "#ffffff03");
    light.addColorStop(0.5, "#0003");
    light.addColorStop(0.8, "#ffffff0b");
    light.addColorStop(1, "#0004");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
    const symbol = typeof glyph === "string" && symbols[glyph];
    if (symbol) {
      const size = width * 0.9;
      ctx.translate((width - size) / 2, (height - size) / 2);
      ctx.scale(size / 24, size / 24);
      ctx.fillStyle = symbol.color;
      ctx.fill(new Path2D(symbol.path), "evenodd");
    } else if (typeof glyph === "string") {
      ctx.font = `350 ${fontSize}px "Inter Variable", sans-serif`;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.translate(width / 2, height / 2);
      ctx.scale(0.85, 1);
      ctx.fillText(glyph, 0, 0);
    }
    cache.set(glyph, face);
    return face;
  };
}

export function animateFlaps(
  canvas: HTMLCanvasElement,
  previous: string,
  target: string,
  play: () => void,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const scale = Math.min(window.devicePixelRatio, 2);
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width * scale));
  const height = Math.max(1, Math.round(bounds.height * scale));
  canvas.width = width;
  canvas.height = height;
  const slotW = (width * (1 - (columns - 1) * 0.0085)) / columns;
  const slotH = (height * (1 - (rows - 1) * 0.03)) / rows;
  const w = Math.round(slotW * 0.9);
  const h = Math.round(slotH * 0.46);
  if (!w || !h) return;
  const key = [
    width,
    height,
    document.fonts.check('350 16px "Inter Variable"'),
  ].join(":");
  let atlas = atlases.get(canvas);
  if (atlas?.key !== key) {
    atlas = { key, face: faceCache(w, h * 2, (width * 0.024) / 0.91) };
    atlases.set(canvas, atlas);
  }
  const { face } = atlas;
  const gap = Math.max(1, Math.round(slotH * 0.016));
  const motors = Array.from(target, (to, i) => {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const from = previous[i] ?? " ";
    const x = Math.round(col * (slotW + width * 0.0085) + slotW * 0.05);
    const y = Math.round(row * (slotH + height * 0.03) + slotH * 0.5 - gap / 2);
    return {
      x,
      y,
      faces: sequence(from, to, i).map(face),
      delay: col * 17 + row * 31 + Math.random() * 95,
      period: 112 + Math.random() * 28,
      lastStep: 0,
      unchanged: from === to && to !== " ",
    };
  }).filter((motor) => !motor.unchanged);

  let last = performance.now();
  let elapsed = 0;
  let frame: number;
  function tick(now: number) {
    // A late frame should not skip a complete mechanical flip.
    elapsed += Math.min(34, Math.max(0, now - last));
    last = now;
    let impacts = 0;
    for (let i = motors.length - 1; i >= 0; i--) {
      const motor = motors[i];
      const { x, y, faces, delay, period } = motor;
      const position = (elapsed - delay) / period;
      if (position < 0) {
        if (elapsed === 0) {
          ctx.fillStyle = "#070708";
          ctx.fillRect(x - 1, y - h - 1, w + 2, h * 2 + gap + 2);
          ctx.drawImage(faces[0], 0, 0, w, h, x, y - h, w, h);
          ctx.drawImage(faces[0], 0, h, w, h, x, y + gap, w, h);
        }
        continue;
      }
      const step = Math.floor(position);
      if (step > motor.lastStep) {
        impacts++;
        motor.lastStep = step;
      }
      if (step >= faces.length - 1) {
        ctx.clearRect(x - 2, y - h - 2, w + 4, h * 2 + gap + 4);
        motors.splice(i, 1);
        continue;
      }

      // The fixed halves expose the next letter above and the old one below.
      ctx.fillStyle = "#070708";
      ctx.fillRect(x - 1, y - h - 1, w + 2, h * 2 + gap + 2);
      ctx.drawImage(faces[step + 1], 0, 0, w, h, x, y - h, w, h);
      ctx.drawImage(faces[step], 0, h, w, h, x, y + gap, w, h);

      // Project a gravity-accelerated leaf around its hinge. Beyond 90 degrees
      // its reverse carries the bottom half of the incoming character.
      const angle = Math.PI * Math.pow(position - step, 1.25);
      const depth = Math.sin(angle);
      const front = angle < Math.PI / 2;
      const extent = Math.min(
        h,
        (Math.abs(Math.cos(angle)) * h) / (1 - 0.09 * depth),
      );
      const top = front ? y - extent : y + gap;
      const spread = depth * w * 0.035;
      ctx.drawImage(
        front ? faces[step] : faces[step + 1],
        0,
        front ? 0 : h,
        w,
        h,
        x - spread,
        top,
        w + spread * 2,
        extent,
      );
      ctx.globalAlpha = 0.55 * depth;
      ctx.fillStyle = "#000";
      ctx.fillRect(x - spread, top, w + spread * 2, extent);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < Math.min(4, impacts); i++) play();
    if (motors.length) frame = requestAnimationFrame(tick);
    else canvas.width = 0;
  }
  tick(last);
  return () => {
    cancelAnimationFrame(frame);
    if (motors.length) canvas.width = 0;
  };
}
