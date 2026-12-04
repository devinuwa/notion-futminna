"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// A registration ticket: holder name, ticket code in Space Mono, and a QR
// encoding the ticket code for door scanning.
export default function TicketCard({
  name,
  ticketCode,
  eventTitle,
  checkedIn,
}: {
  name: string;
  ticketCode: string;
  eventTitle: string;
  checkedIn?: boolean;
}) {
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(ticketCode, { width: 180, margin: 1 })
      .then((url) => {
        if (alive) setQr(url);
      })
      .catch(() => setQr(null));
    return () => {
      alive = false;
    };
  }, [ticketCode]);

  return (
    <div className="max-w-[420px] rounded-[14px] border-2 border-ink bg-card p-5 shadow-card">
      <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-green">
        Event ticket
      </p>
      <h3 className="mt-1 font-display text-[20px] leading-snug">{eventTitle}</h3>
      <div className="mt-4 flex items-center gap-4">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qr}
            alt={`QR code for ticket ${ticketCode}`}
            className="h-[110px] w-[110px] rounded-[8px] border-2 border-ink"
          />
        ) : (
          <div className="flex h-[110px] w-[110px] items-center justify-center rounded-[8px] border-2 border-ink bg-paper font-mono text-[11px] text-muted">
            QR loading…
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-[16px] font-bold">{name}</p>
          <p className="mt-1 font-mono text-[18px] font-bold tracking-wide">
            {ticketCode}
          </p>
          <p className="mt-1 text-[13px] text-muted">
            {checkedIn
              ? "Checked in — you are inside."
              : "Show this code or the QR at the door."}
          </p>
        </div>
      </div>
    </div>
  );
}
