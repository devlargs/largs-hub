import { describe, expect, it } from "vitest";
import { sendNowError } from "../electron/messengerAutomation/sendNowResult";

describe("sendNowError", () => {
  it("returns null when the message was sent", () => {
    expect(sendNowError("sent")).toBeNull();
  });

  it("names a missing compose box or send button", () => {
    expect(sendNowError("no-input")).toBe("Chat input not found — open a conversation first");
    expect(sendNowError("no-send-button")).toBe("Send button not found");
  });

  it("says the script couldn't run when the page threw or was navigating", () => {
    expect(sendNowError("error")).toBe("Could not run in the page");
  });

  it("treats an unexpected script result as a failure to run, not an unloaded service", () => {
    expect(sendNowError(undefined)).toBe("Could not run in the page");
    expect(sendNowError("something-else")).toBe("Could not run in the page");
  });

  it("reports an unloaded service only when the view is gone", () => {
    expect(sendNowError(null)).toBe("Service is not loaded");
  });
});
