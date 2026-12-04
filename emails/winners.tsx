import { Text } from "@react-email/components";
import { ActionButton, EmailLayout, SITE_URL, styles } from "./_layout";

export interface WinnersEmailProps {
  winnerName: string;
  quizTitle: string;
  points: number;
  body?: string;
  unsubscribeUrl: string;
}

export default function WinnersEmail({
  winnerName,
  quizTitle,
  points,
  body,
  unsubscribeUrl,
}: WinnersEmailProps) {
  return (
    <EmailLayout
      preview={`${winnerName} won ${quizTitle} with ${points} points`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={styles.h1}>We have a champion</Text>
      <Text style={styles.body}>
        <b>{winnerName}</b> won <b>{quizTitle}</b> with{" "}
        <b>{points} points</b>. Congratulations, champion — and well played to
        everyone who took part.
      </Text>
      {body &&
        body.split(/\n+/).filter(Boolean).map((para, i) => (
          <Text key={i} style={styles.body}>
            {para}
          </Text>
        ))}
      <ActionButton href={`${SITE_URL}/#wins`}>See the spotlight</ActionButton>
    </EmailLayout>
  );
}
