import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { ReactNode } from "react";

// Freebuff-style letterhead (per DESIGN.md): a white rounded card on a soft
// pale background, the big Notion @ FUTMINNA lockup at the top, one clear
// action button, and a plain footer with an unsubscribe link.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://notion-futminna.vercel.app";

export function EmailLayout({
  preview,
  children,
  unsubscribeUrl,
}: {
  preview: string;
  children: ReactNode;
  unsubscribeUrl: string;
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: "#F3F1EA",
          fontFamily: "Archivo, Arial, sans-serif",
          margin: 0,
          padding: "24px 12px",
        }}
      >
        <Container
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: "16px",
            border: "2px solid #111111",
            maxWidth: "560px",
            margin: "0 auto",
            padding: "32px 32px 24px",
          }}
        >
          <Section>
            <Img
              src={`${process.env.NEXT_PUBLIC_SUPABASE_URL || "https://peitudbgvqeagbxajodu.supabase.co"}/storage/v1/object/public/photos/site/lockup.png`}
              alt="Notion @ FUTMINNA"
              width="220"
              height="42"
              style={{ display: "block" }}
            />
          </Section>
          <Hr style={{ borderColor: "#E3F2E7", borderWidth: "2px", margin: "20px 0" }} />
          {children}
          <Hr style={{ borderColor: "#EEEEEE", margin: "28px 0 16px" }} />
          <Text style={{ color: "#5C5C55", fontSize: "12px", lineHeight: "18px", margin: 0 }}>
            Notion @ FUTMINNA · Federal University of Technology, Minna ·
            Window on America, FUTMinna Main Library
            <br />
            You are receiving this because you are a member of the community or
            registered for an event.{" "}
            <Link href={unsubscribeUrl} style={{ color: "#0F7B3D" }}>
              Unsubscribe
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export const styles = {
  h1: {
    fontFamily: "Archivo, Arial, sans-serif",
    fontSize: "24px",
    fontWeight: 800,
    color: "#111111",
    lineHeight: "30px",
    margin: "0 0 12px",
  } as const,
  body: {
    fontSize: "15px",
    lineHeight: "24px",
    color: "#2B2B28",
    margin: "0 0 14px",
  } as const,
  meta: {
    fontFamily: "'Space Mono', monospace",
    fontSize: "13px",
    lineHeight: "20px",
    color: "#0F7B3D",
    fontWeight: 700,
    margin: "0 0 14px",
  } as const,
  button: {
    backgroundColor: "#0F7B3D",
    border: "2px solid #111111",
    borderRadius: "10px",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: 700,
    padding: "12px 22px",
    textDecoration: "none",
    display: "inline-block",
  } as const,
};

export function ActionButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Section style={{ margin: "8px 0 4px" }}>
      <Button href={href} style={styles.button}>
        {children}
      </Button>
    </Section>
  );
}
