import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i";

export interface WelcomeEmailProps {
  firstName: string;
  fullName: string;
  memberCode: string;
  department: string;
  level: string;
  unsubscribeUrl: string;
}

export default function WelcomeEmail({
  firstName,
  fullName,
  memberCode,
  department,
  level,
  unsubscribeUrl,
}: WelcomeEmailProps) {
  return (
    <EmailLayout
      preview={`Welcome to Notion @ FUTMINNA. Your member ID is ${memberCode}`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={styles.h1}>Welcome, {firstName}</Text>
      <Text style={styles.body}>
        You are now a member of Notion @ FUTMINNA, the student community at
        the Federal University of Technology, Minna. Here are your details:
      </Text>
      <Text style={styles.body}>
        <b>Name:</b> {fullName}
        <br />
        <b>Member ID:</b>{" "}
        <span style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
          {memberCode}
        </span>
        <br />
        <b>Department:</b> {department}
        <br />
        <b>Level:</b> {level}
      </Text>
      <Text style={styles.body}>
        Use your member ID to register for events in seconds and to check in
        at the door. Your digital ID card is on the website. Sign in any time
        to download it again.
      </Text>
      <Text style={styles.body}>
        Most community life happens in our WhatsApp group: announcements,
        study help and event news. Join it with the button below.
      </Text>
      <ActionButton href={WHATSAPP_GROUP_URL}>
        Join the WhatsApp community
      </ActionButton>
      <Text style={{ ...styles.body, marginTop: "14px" }}>
        If the button does not work, copy this link into your browser:
        <br />
        {WHATSAPP_GROUP_URL}
      </Text>
      <Text style={styles.body}>
        Events are listed on the website at {SITE_URL}. We look forward to
        seeing you at the next one.
      </Text>
      <Text style={styles.body}>The Notion @ FUTMINNA team</Text>
    </EmailLayout>
  );
}
