import { describe, expect, it } from "vitest";
import { certificateFileName } from "@/lib/certificates";

describe("certificateFileName", () => {
  it("slugs the attendee name", () => {
    expect(certificateFileName("Suleiman Adamu")).toBe(
      "certificate-suleiman-adamu.png",
    );
    expect(certificateFileName("Maryam Modupe Owolarafe")).toBe(
      "certificate-maryam-modupe-owolarafe.png",
    );
  });

  it("falls back for names with no slug characters", () => {
    expect(certificateFileName("!!!")).toBe("certificate-participant.png");
  });
});
