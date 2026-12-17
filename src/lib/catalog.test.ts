import { describe, expect, it } from "vitest";
import { computeSkillMatch, runDeterministicSafetyRules } from "./catalog";

describe("computeSkillMatch", () => {
  it("computes 50% for 2/4 and 75% for 3/4 flagship skills", () => {
    const req = [
      "skill-product-caption",
      "skill-customer-reply",
      "skill-order-recording",
      "skill-sheet-basics",
    ] as const;

    const before = computeSkillMatch(
      ["skill-customer-reply", "skill-order-recording"],
      [...req]
    );
    expect(before.coveragePercent).toBe(50);
    expect(before.matched).toHaveLength(2);
    expect(before.missing).toHaveLength(2);

    const after = computeSkillMatch(
      [
        "skill-customer-reply",
        "skill-order-recording",
        "skill-product-caption",
      ],
      [...req]
    );
    expect(after.coveragePercent).toBe(75);
    expect(after.matched).toHaveLength(3);
    expect(after.missing).toEqual(["skill-sheet-basics"]);
  });
});

describe("runDeterministicSafetyRules", () => {
  it("rejects explicit upfront deposit", () => {
    expect(
      runDeterministicSafetyRules("Helper", "20,000 MMK deposit required", "")
        ?.decision
    ).toBe("rejected");
  });

  it("allows 'no deposit, no fees' wording", () => {
    expect(
      runDeterministicSafetyRules(
        "Helper",
        "No deposit, no fees. Pay 150,000 MMK/month",
        "150,000 MMK/month"
      )
    ).toBeNull();
  });

  it("allows salary paid by bank deposit", () => {
    expect(
      runDeterministicSafetyRules(
        "Helper",
        "Salary paid by bank deposit",
        "150,000 MMK/month"
      )
    ).toBeNull();
  });

  it("rejects disguised upfront payment for training kit", () => {
    expect(
      runDeterministicSafetyRules(
        "Shop Assistant",
        "Send 5,000 MMK first for training kit",
        ""
      )?.decision
    ).toBe("rejected");
  });

  it("rejects Burmese-digit upfront payment for starter kit", () => {
    expect(
      runDeterministicSafetyRules(
        "Shop Assistant",
        "Transfer ၅,၀၀၀ MMK before to start",
        ""
      )?.decision
    ).toBe("rejected");
  });

  it("rejects NRC photo requests", () => {
    expect(
      runDeterministicSafetyRules(
        "Helper",
        "Send your NRC photo to Telegram",
        ""
      )?.decision
    ).toBe("rejected");
  });

  it("passes clean remote SME listing", () => {
    expect(
      runDeterministicSafetyRules(
        "Online Shop Assistant",
        "Reply to customer messages and record daily orders.",
        "Pay: 150,000 MMK / month"
      )
    ).toBeNull();
  });
});
