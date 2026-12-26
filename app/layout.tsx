import type { Metadata } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import GridBackground from "@/components/GridBackground";
import { MotionProvider } from "@/components/Motion";
import { siteAsset } from "@/lib/supabase/public";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://notion-futminna.vercel.app"),
  title: "Notion @ FUTMINNA | Learn, build and connect",
  description:
    "Notion @ FUTMINNA is the student community at the Federal University of Technology, Minna. Workshops, build sessions, quiz nights, free templates and tools for every student in every department.",
  icons: { icon: siteAsset("cube.png") },
  openGraph: {
    title: "Notion @ FUTMINNA | Learn, build and connect",
    description:
      "Workshops, build sessions, quiz nights, free templates and tools for FUTMINNA students.",
    url: "https://notion-futminna.vercel.app",
    siteName: "Notion @ FUTMINNA",
    images: [{ url: siteAsset("lockup.png"), alt: "Notion @ FUTMINNA" }],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Notion @ FUTMINNA | Learn, build and connect",
    description:
      "Workshops, build sessions, quiz nights, free templates and tools for FUTMINNA students.",
    images: [siteAsset("lockup.png")],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <GridBackground />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
