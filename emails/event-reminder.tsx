import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export interface EventReminderEmailProps {
  eventTitle: string;
  whenText: string;
  venue: string;
  slug: string;
  ticketCode?: string;
  unsubscribeUrl: string;
}

export default function EventReminderEmail({
  eventTitle,
  whenText,
  venue,
  slug,
  ticketCode,
  unsubscribeUrl,
}: EventReminderEmailProps) {
  return (
    <EmailLayout preview={`Reminder: ${eventTitle} is coming up`} unsubscribeUrl={unsubscribeUrl}>
      <Text style={styles.h1}>See you soon at {eventTitle}</Text>
      <Text style={styles.meta}>
        {whenText}
        <br />
        {venue}
      </Text>
      <Text style={styles.body}>
        This is a friendly reminder about the event you registered for. Doors
        check-in opens 2 hours before the start — come a little early, and
        bring your ticket code or member ID.
      </Text>
      {ticketCode && (
        <Text style={styles.meta}>Your ticket code: {ticketCode}</Text>
      )}
      <ActionButton href={`${SITE_URL}/e/${slug}/check-in`}>
        Open the check-in page
      </ActionButton>
    </EmailLayout>
  );
}
