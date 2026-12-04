import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export interface WelcomeEmailProps {
  firstName: string;
  memberCode: string;
  unsubscribeUrl: string;
}

export default function WelcomeEmail({
  firstName,
  memberCode,
  unsubscribeUrl,
}: WelcomeEmailProps) {
  return (
    <EmailLayout
      preview={`Welcome to Notion @ FUTMINNA — your member ID is ${memberCode}`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={styles.h1}>Welcome, {firstName}</Text>
      <Text style={styles.body}>
        You are now a member of Notion @ FUTMINNA, the student community at
        the Federal University of Technology, Minna. Your permanent member ID
        is:
      </Text>
      <Text style={{ ...styles.meta, fontSize: "20px" }}>{memberCode}</Text>
      <Text style={styles.body}>
        Use it to register for events in seconds and to check in at the door.
        Your digital ID card is on the website — sign in any time to download
        it again.
      </Text>
      <ActionButton href={`${SITE_URL}/#events`}>See upcoming events</ActionButton>
      <Text style={{ ...styles.body, marginTop: "14px" }}>
        Learn. Build. Connect. — The Notion @ FUTMINNA team
      </Text>
    </EmailLayout>
  );
}
