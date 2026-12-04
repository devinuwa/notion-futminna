import { describe, expect, it } from "vitest";
import { renderTemplate } from "@/lib/email/templates";
import { WHATSAPP_GROUP_URL } from "@/emails/welcome";

// The welcome email is the member's record of joining: it must carry their
// details and the WhatsApp community link.
describe("welcome email", () => {
  it("includes the member details and the WhatsApp group link", async () => {
    const { html, text } = await renderTemplate(
      "welcome",
      {
        firstName: "Ada",
        fullName: "Ada Bello",
        memberCode: "NFM-26-0001",
        department: "Mechatronics Engineering",
        level: "300",
      },
      "ada@example.com",
    );
    for (const expected of [
      "Ada Bello",
      "NFM-26-0001",
      "Mechatronics Engineering",
      "300 level",
      WHATSAPP_GROUP_URL,
    ]) {
      expect(html).toContain(expected);
      expect(text).toContain(expected);
    }
    expect(WHATSAPP_GROUP_URL).toBe(
      "https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i",
    );
  });

  it("has no em dashes or en dashes", async () => {
    const { html, text } = await renderTemplate(
      "welcome",
      { firstName: "Ada", memberCode: "NFM-26-0001" },
      "ada@example.com",
    );
    expect(html).not.toContain("—");
    expect(text).not.toContain("—");
    expect(text).not.toContain("–");
  });
});
