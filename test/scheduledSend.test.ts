import { describe, expect, it } from "vitest";
import {
  NOT_SENT_RESULT,
  SCHEDULED_RETRY_MS,
  nextScheduledStep,
} from "../electron/messengerAutomation/scheduledSend";
import { MISSED_GRACE_MS } from "../electron/automationRestore";

const AT = 1_700_000_000_000;

describe("nextScheduledStep", () => {
  it("is done once the message was sent", () => {
    expect(nextScheduledStep("sent", AT, AT)).toEqual({ action: "done" });
    expect(nextScheduledStep("sent", AT, AT + 2 * MISSED_GRACE_MS)).toEqual({ action: "done" });
  });

  it("retries every failure inside the grace window", () => {
    for (const result of ["no-input", "no-send-button", "error", null, undefined, 42]) {
      expect(nextScheduledStep(result, AT, AT + 1000)).toEqual({
        action: "retry",
        delayMs: SCHEDULED_RETRY_MS,
      });
    }
    expect(nextScheduledStep("no-input", AT, AT + MISSED_GRACE_MS).action).toBe("retry");
  });

  it("gives up once the grace window has passed", () => {
    expect(nextScheduledStep("no-input", AT, AT + MISSED_GRACE_MS + 1)).toEqual({
      action: "give-up",
      reason: NOT_SENT_RESULT,
    });
  });
});
