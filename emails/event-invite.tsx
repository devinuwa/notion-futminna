import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export interface EventInviteEmailProps {
  eventTitle: string;
  description: string;
  whenText: string;
  venue: string;
  slug: string;
  unsubscribeUrl: string;
}

export default function EventInviteEmail({
  eventTitle,
  description,
  whenText,
  venue,
  slug,
  unsubscribeUrl,
}: EventInviteEmailProps) {
  return (
    <EmailLayout preview={`You are invited: ${eventTitle}`} unsubscribeUrl={unsubscribeUrl}>
      <Text style={styles.h1}>{eventTitle}</Text>
      <Text style={styles.meta}>
        {whenText}
        <br />
        {venue}
      </Text>
      {description.split(/\n+/).filter(Boolean).map((para, i) => (
        <Text key={i} style={styles.body}>
          {para}
        </Text>
      ))}
      <ActionButton href={`${SITE_URL}/e/${slug}`}>Register for this event</ActionButton>
      <Text style={{ ...styles.body, marginTop: "14px" }}>
        Registration is free. Register early — places are limited, and your
        ticket code is what you check in with at the door.
      </Text>
    </EmailLayout>
  );
}
