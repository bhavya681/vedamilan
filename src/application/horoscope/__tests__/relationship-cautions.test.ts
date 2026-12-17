import { describe, expect, it } from "vitest";
import { buildRelationshipCautions } from "../relationship-cautions";

describe("relationship discernment prompts", () => {
  it("surfaces careful verification prompts without diagnosing a partner", () => {
    const read = buildRelationshipCautions({
      seventhLord: "Mars",
      planets: [
        { planet: "Mars", house: 8 },
        { planet: "Rahu", house: 7 },
        { planet: "Venus", house: 7 },
        { planet: "Moon", house: 7 },
        { planet: "Mercury", house: 7 },
        { planet: "Jupiter", house: 12 },
      ],
    });

    expect(read.cautions.length).toBeGreaterThanOrEqual(3);
    expect(read.cautions.some((item) => item.id === "seventh-lord-dusthana")).toBe(true);
    expect(read.cautions.some((item) => item.id === "seventh-house-intensity")).toBe(true);
    expect(read.cautions.some((item) => item.id === "transparency-check")).toBe(true);
    expect(read.safetyNote).toMatch(/no chart can prove abuse, cheating/i);
    expect(read.cautions.map((item) => item.message).join(" ")).not.toMatch(
      /will be violent|will cheat|is abusive/i,
    );
  });

  it("does not create a warning from a supportive snapshot alone", () => {
    const read = buildRelationshipCautions({
      seventhLord: "Venus",
      planets: [
        { planet: "Venus", house: 7 },
        { planet: "Jupiter", house: 9 },
        { planet: "Moon", house: 5 },
      ],
    });

    expect(read.cautions).toHaveLength(0);
  });
});
