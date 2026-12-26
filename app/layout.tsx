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
  alternates: { canonical: "https://notion-futminna.vercel.app/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  keywords: [
    "Notion FUTMINNA",
    "FUTMINNA student community",
    "Notion campus community Nigeria",
    "student workshops Minna",
  ],
  openGraph: {
    title: "Notion @ FUTMINNA | Learn, build and connect",
    description:
      "Workshops, build sessions, quiz nights, free templates and tools for FUTMINNA students.",
    url: "https://notion-futminna.vercel.app",
    siteName: "Notion @ FUTMINNA",
    locale: "en_NG",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://notion-futminna.vercel.app/#organization",
                  name: "Notion @ FUTMINNA",
                  url: "https://notion-futminna.vercel.app/",
                  logo: siteAsset("cube.png"),
                  sameAs: ["https://x.com/notionFUTMINNA"],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://notion-futminna.vercel.app/#website",
                  name: "Notion @ FUTMINNA",
                  url: "https://notion-futminna.vercel.app/",
                  publisher: {
                    "@id": "https://notion-futminna.vercel.app/#organization",
                  },
                  inLanguage: "en-NG",
                },
              ],
            }),
          }}
        />
        <GridBackground />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
