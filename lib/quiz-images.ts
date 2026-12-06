// Client-side image generators for quiz results: the downloadable
// leaderboard and the winner spotlight flyer. The spotlight follows the
// approved Notion Showdown spotlight layout (same canvas proportions,
// colours and type voices), redrawn with the winner's own details.

const PAPER = "#F7F6F3";
const INK = "#111111";
const MINT = "#BFE3C6";
const GREEN_D = "#2E7D5B";
const GREY = "#787670";
const GOLD = "#E9A813";
const GOLD_L = "#F3CD69";
const DOT = "#E3E1DC";
const LINE = "#E4E1D8";

export interface LeaderboardImageRow {
  rank: number;
  name: string;
  score: number;
  correctCount: number;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  startSize: number,
  maxWidth: number,
): number {
  let size = startSize;
  while (size > 20) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 4;
  }
  return size;
}

function centered(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: string,
  fill: string,
  spacing = 0,
  width: number = ctx.canvas.width,
) {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textBaseline = "alphabetic";
  if (!spacing) {
    const w = ctx.measureText(text).width;
    ctx.fillText(text, (width - w) / 2, y);
    return;
  }
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total =
    widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
  let x = (width - total) / 2;
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, x, y);
    x += widths[i] + spacing;
  });
}

function dotGrid(
  ctx: CanvasRenderingContext2D,
  step: number,
  r: number,
  width: number = ctx.canvas.width,
  height: number = ctx.canvas.height,
) {
  ctx.fillStyle = DOT;
  for (let x = step; x < width; x += step) {
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function sparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
) {
  const pts: [number, number][] = [
    [cx, cy - r],
    [cx + r * 0.22, cy - r * 0.22],
    [cx + r, cy],
    [cx + r * 0.22, cy + r * 0.22],
    [cx, cy + r],
    [cx - r * 0.22, cy + r * 0.22],
    [cx - r, cy],
    [cx - r * 0.22, cy - r * 0.22],
  ];
  ctx.fillStyle = fill;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image failed."))),
      "image/png",
    ),
  );
}

// ---------------- Leaderboard image ----------------

export async function downloadLeaderboardImage(args: {
  quizTitle: string;
  dateLabel: string;
  rows: LeaderboardImageRow[];
  lockupUrl: string;
  filename: string;
}) {
  await document.fonts.ready;
  const W = 1200;
  const topRows = args.rows.slice(0, 10);
  const H = 588 + topRows.length * 96 + 130;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  dotGrid(ctx, 60, 3);

  const lockup = await loadImage(args.lockupUrl);
  if (lockup) {
    const lw = 430;
    const lh = (lockup.height * lw) / lockup.width;
    ctx.drawImage(lockup, (W - lw) / 2, 56, lw, lh);
  } else {
    centered(ctx, "Notion @ FUTMINNA", 110, "800 44px Archivo", INK);
  }

  centered(ctx, "LEADERBOARD", 300, "900 96px Archivo", INK);
  centered(
    ctx,
    args.quizTitle.toUpperCase(),
    356,
    "700 30px 'Space Mono'",
    GREEN_D,
    4,
  );
  centered(ctx, args.dateLabel, 416, "400 24px 'Space Mono'", GREY);

  let y = 488;
  for (const row of topRows) {
    const isTop3 = row.rank <= 3;
    if (isTop3) {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(90, y - 58, W - 180, 80, 14);
      ctx.fill();
      ctx.stroke();
    }
    // rank badge
    ctx.beginPath();
    ctx.arc(150, y - 18, 26, 0, Math.PI * 2);
    ctx.fillStyle = row.rank === 1 ? "#F2C230" : LINE;
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = "700 26px 'Space Mono'";
    ctx.textAlign = "center";
    ctx.fillText(String(row.rank), 150, y - 9);
    ctx.textAlign = "left";
    // name and points
    const nameSize = fitFont(ctx, row.name, 700, "Archivo", 38, 640);
    ctx.font = `700 ${nameSize}px Archivo`;
    ctx.fillStyle = INK;
    ctx.fillText(row.name, 200, y - 8);
    ctx.font = "700 32px 'Space Mono'";
    const pts = `${row.score} pts`;
    const pw = ctx.measureText(pts).width;
    ctx.fillText(pts, W - 130 - pw, y - 8);
    y += 96;
  }

  centered(
    ctx,
    "notion-futminna.vercel.app",
    H - 48,
    "400 24px 'Space Mono'",
    GREY,
  );

  download(await toBlob(canvas), args.filename);
}

// ---------------- Spotlight flyer ----------------

export async function downloadSpotlightFlyer(args: {
  name: string;
  department: string | null;
  quizTitle: string;
  points: number;
  place: string; // "1ST"
  photoUrl: string | null;
  lockupUrl: string;
  filename: string;
}) {
  await document.fonts.ready;
  // Same proportions as the approved Showdown spotlight (2160 x 3000),
  // drawn at half size.
  const S = 0.5;
  const W = 2160 * S;
  const H = 3000 * S;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(S, S); // draw in the original 2160 x 3000 coordinates

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 2160, 3000);
  dotGrid(ctx, 90, 4, 2160, 3000);

  const lockup = await loadImage(args.lockupUrl);
  if (lockup) {
    const lw = 820;
    const lh = (lockup.height * lw) / lockup.width;
    ctx.drawImage(lockup, 2160 / 2 - lw / 2, 92, lw, lh);
  } else {
    centered(ctx, "Notion @ FUTMINNA", 190, "800 64px Archivo", INK, 0, 2160);
  }

  centered(ctx, "COMMUNITY SPOTLIGHT", 322 + 46, "700 46px 'Space Mono'", GREEN_D, 14, 2160);

  const spotSize = fitFont(ctx, "SPOTLIGHT", 900, "Archivo", 250, 1950);
  centered(ctx, "SPOTLIGHT", 408 + spotSize, "900 " + spotSize + "px Archivo", INK, 0, 2160);

  // Mint bar with OF THE WEEK
  ctx.font = "900 108px Archivo";
  const weekText = "OF THE WEEK";
  const tw2 = ctx.measureText(weekText).width;
  ctx.fillStyle = MINT;
  ctx.fillRect((2160 - tw2) / 2 - 30, 690, tw2 + 60, 148);
  ctx.fillStyle = INK;
  ctx.fillText(weekText, (2160 - tw2) / 2, 700 + 108);

  // Photo with hard shadow and border
  const pw = 1220;
  const ph = 1380;
  const px = 2160 / 2 - pw / 2;
  const py = 920;
  ctx.fillStyle = INK;
  ctx.fillRect(px + 26, py + 26, pw, ph);
  const photo = args.photoUrl ? await loadImage(args.photoUrl) : null;
  if (photo) {
    // cover-fit into the frame
    const target = pw / ph;
    const sr = photo.width / photo.height;
    let sw = photo.width;
    let sh = photo.height;
    let sx = 0;
    let sy = 0;
    if (sr > target) {
      sw = photo.height * target;
      sx = (photo.width - sw) / 2;
    } else {
      sh = photo.width / target;
      sy = photo.height * 0.04;
    }
    ctx.drawImage(photo, sx, sy, sw, sh, px, py, pw, ph);
  } else {
    ctx.fillStyle = GREEN_D;
    ctx.fillRect(px, py, pw, ph);
    const initials = args.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");
    centered(ctx, initials, py + ph / 2 + 90, "900 260px Archivo", "#FFFFFF", 0, 2160);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.strokeRect(px, py, pw, ph);

  // Gold starburst badge
  ctx.save();
  ctx.translate(px + pw - 330 + 240, py - 150 + 240);
  ctx.rotate((-12 * Math.PI) / 180);
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const r = i % 2 === 0 ? 224 : 178;
    const a = (Math.PI * i) / 16;
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.textAlign = "center";
  ctx.font = "900 96px Archivo";
  ctx.fillStyle = GOLD_L;
  ctx.fillText(args.place, 0, 4);
  ctx.font = "700 40px 'Space Mono'";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("PLACE", 0, 62);
  ctx.textAlign = "left";
  ctx.restore();

  sparkle(ctx, 215, 1050, 48, INK);
  sparkle(ctx, 1955, 1500, 44, GREEN_D);
  sparkle(ctx, 215, 2050, 40, GREEN_D);

  // Name, department, pill, footer
  const nameText = args.name.toUpperCase();
  const nameSize = fitFont(ctx, nameText, 900, "Archivo", 150, 1980);
  centered(ctx, nameText, 2400 + nameSize, "900 " + nameSize + "px Archivo", INK, 0, 2160);

  if (args.department) {
    centered(
      ctx,
      args.department.toUpperCase(),
      2590 + 56,
      "700 56px 'Space Mono'",
      GREEN_D,
      6,
      2160,
    );
  }

  const pillText = `${args.quizTitle.toUpperCase()} · ${args.place} PLACE · ${args.points} POINTS`;
  const pillSize = fitFont(ctx, pillText, 700, "'Space Mono'", 50, 1840);
  ctx.font = `700 ${pillSize}px 'Space Mono'`;
  const pillW = ctx.measureText(pillText).width + 140;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect((2160 - pillW) / 2, 2700, pillW, 120, 60);
  ctx.fill();
  centered(
    ctx,
    pillText,
    2700 + 60 + pillSize * 0.36,
    `700 ${pillSize}px 'Space Mono'`,
    "#FFFFFF",
    0,
    2160,
  );

  centered(
    ctx,
    `WINNER · ${args.quizTitle.toUpperCase()} · NOTION @ FUTMINNA`,
    2890 + 36,
    "400 36px 'Space Mono'",
    GREY,
    2,
    2160,
  );

  download(await toBlob(canvas), args.filename);
}
