import { describe, expect, it, vi } from "vitest";
import { UNREADABLE_PASSCODE, fillPasscode } from "../electron/passcodes/fill";

const setup = (secret: string | null) => {
  const type = vi.fn();
  const unreadable = vi.fn();
  const reveal = vi.fn(() => secret);
  return { reveal, type, unreadable };
};

describe("fillPasscode", () => {
  it("types a passcode that decrypts and says nothing", () => {
    const deps = setup("hunter2");
    fillPasscode("p1", deps);
    expect(deps.reveal).toHaveBeenCalledWith("p1");
    expect(deps.type).toHaveBeenCalledWith("hunter2");
    expect(deps.unreadable).not.toHaveBeenCalled();
  });

  it("types nothing and explains when the passcode can't be decrypted", () => {
    const deps = setup(null);
    fillPasscode("p1", deps);
    expect(deps.type).not.toHaveBeenCalled();
    expect(deps.unreadable).toHaveBeenCalledWith(UNREADABLE_PASSCODE);
  });

  it("uses the same words as Copy", () => {
    expect(UNREADABLE_PASSCODE).toBe(
      "This passcode can't be read on this computer. Edit it and enter it again.",
    );
  });
});
