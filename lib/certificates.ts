// Certificate of participation generator (client canvas), in the
// community brand: paper background with a dot grid, the lockup,
// Archivo display type, Space Mono for the data lines, and the Campus
// Lead's name as the sign-off. One template for every event.

import { siteAsset } from "@/lib/supabase/public";
import { formatDay } from "@/lib/format";

export interface CertificateData {
  attendeeName: string;
  eventTitle: string;
  eventDate: string; // ISO
  venue: string | null;
  ticketCode: string;
}

export function certificateFileName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `certificate-${slug || "participant"}.png`;
}

const INK = "#111111";
const GREEN_D = "#2E7D5B";
const MINT = "#BFE3C6";
const GREY = "#787670";
const DOT = "#E3E1DC";

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  start: number,
  maxWidth: number,
): string {
  let size = start;
  while (size > 28) {
    ctx.font = `${weight} ${size}px Archivo, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  }
  return ctx.font;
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

export async function downloadCertificate(data: CertificateData): Promise<void> {
  const W = 1600;
  const H = 1131;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await document.fonts.ready;

  // Paper background with dot grid.
  ctx.fillStyle = "#F7F6F3";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = DOT;
  for (let x = 48; x < W; x += 56) {
    for (let y = 48; y < H; y += 56) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Hairline frame.
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Lockup.
  const lockup = await loadImage(siteAsset("lockup.png"));
  if (lockup) {
    const lw = 460;
    const lh = (lockup.height / lockup.width) * lw;
    ctx.drawImage(lockup, (W - lw) / 2, 92, lw, lh);
  } else {
    ctx.fillStyle = INK;
    ctx.font = "800 44px Archivo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Notion @ FUTMINNA", W / 2, 150);
  }
  ctx.textAlign = "center";

  // Kicker.
  ctx.fillStyle = GREEN_D;
  ctx.font = "700 30px 'Space Mono', monospace";
  ctx.fillText("C E R T I F I C A T E   O F   P A R T I C I P A T I O N", W / 2, 300);

  // Name.
  ctx.fillStyle = INK;
  ctx.font = fitFont(ctx, data.attendeeName, 800, 96, W - 240);
  ctx.fillText(data.attendeeName, W / 2, 440);

  // Mint rule.
  const ruleW = Math.min(560, ctx.measureText(data.attendeeName).width);
  ctx.fillStyle = MINT;
  ctx.fillRect((W - ruleW) / 2, 478, ruleW, 10);

  // Body.
  ctx.fillStyle = "#2B2B28";
  ctx.font = "400 34px Archivo, sans-serif";
  ctx.fillText("took part in", W / 2, 566);
  ctx.fillStyle = INK;
  ctx.font = fitFont(ctx, data.eventTitle, 700, 52, W - 200);
  ctx.fillText(data.eventTitle, W / 2, 640);

  ctx.fillStyle = GREEN_D;
  ctx.font = "700 30px 'Space Mono', monospace";
  const when = formatDay(data.eventDate).toUpperCase();
  const line = data.venue ? `${when} · ${data.venue.toUpperCase()}` : when;
  ctx.fillText(line, W / 2, 716);

  // Sign-off.
  ctx.fillStyle = INK;
  ctx.font = "italic 700 46px Georgia, serif";
  ctx.fillText("Ibrahim Danjuma", W / 2, 900);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 170, 922);
  ctx.lineTo(W / 2 + 170, 922);
  ctx.stroke();
  ctx.fillStyle = GREY;
  ctx.font = "400 24px 'Space Mono', monospace";
  ctx.fillText("IBRAHIM DANJUMA · CAMPUS LEAD", W / 2, 962);
  ctx.fillText("NOTION @ FUTMINNA", W / 2, 996);

  // Ticket reference.
  ctx.textAlign = "left";
  ctx.fillStyle = GREY;
  ctx.font = "400 22px 'Space Mono', monospace";
  ctx.fillText(`TICKET ${data.ticketCode}`, 72, H - 66);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = certificateFileName(data.attendeeName);
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
