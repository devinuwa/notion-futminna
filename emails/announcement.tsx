import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export interface AnnouncementEmailProps {
  title: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl: string;
}

export default function AnnouncementEmail({
  title,
  body,
  ctaLabel,
  ctaUrl,
  unsubscribeUrl,
}: AnnouncementEmailProps) {
  return (
    <EmailLayout preview={title} unsubscribeUrl={unsubscribeUrl}>
      <Text style={styles.h1}>{title}</Text>
      {body.split(/\n+/).filter(Boolean).map((para, i) => (
        <Text key={i} style={styles.body}>
          {para}
        </Text>
      ))}
      {ctaLabel && ctaUrl && (
        <ActionButton href={ctaUrl.startsWith("http") ? ctaUrl : `${SITE_URL}${ctaUrl}`}>
          {ctaLabel}
        </ActionButton>
      )}
    </EmailLayout>
  );
}
