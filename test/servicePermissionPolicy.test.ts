import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "electron";
import type { Service } from "../electron/shared/types";
import { attachPermissionPolicy } from "../electron/serviceViews/permissions";
import { viewState } from "../electron/serviceViews/state";

// The session handlers behind a service's permissions. Electron calls the
// request handler before showing each notification, and the check handler for
// what the page reads as Notification.permission.

const { storeData } = vi.hoisted(() => ({ storeData: { services: [] as Service[] } }));

vi.mock("../electron/store", () => ({
  store: { get: (key: keyof typeof storeData) => storeData[key] },
}));

const URL = "https://chat.example.com/";

function attach() {
  type Request = NonNullable<Parameters<Session["setPermissionRequestHandler"]>[0]>;
  type Check = NonNullable<Parameters<Session["setPermissionCheckHandler"]>[0]>;
  let request!: Request;
  let check!: Check;
  const session = {
    setPermissionRequestHandler: (handler: Request) => (request = handler),
    setPermissionCheckHandler: (handler: Check) => (check = handler),
  };
  attachPermissionPolicy(session as never, "a");
  return {
    showsNotification: () => {
      const callback = vi.fn();
      request(null as never, "notifications", callback, { requestingUrl: URL } as never);
      return callback.mock.calls[0][0] as boolean;
    },
    pageSeesGranted: () => check(null, "notifications", URL, {} as never),
  };
}

beforeEach(() => {
  viewState.viewsSuppressed = false;
  storeData.services = [{ id: "a", name: "A", url: URL } as Service];
});

describe("attachPermissionPolicy", () => {
  it("drops notifications while locked and shows them again after unlock", () => {
    const page = attach();
    expect(page.showsNotification()).toBe(true);
    viewState.viewsSuppressed = true;
    expect(page.showsNotification()).toBe(false);
    viewState.viewsSuppressed = false;
    expect(page.showsNotification()).toBe(true);
  });

  it("keeps the page's permission granted while locked", () => {
    viewState.viewsSuppressed = true;
    expect(attach().pageSeesGranted()).toBe(true);
  });

  it("follows the Notifications switch in both, live", () => {
    const page = attach();
    storeData.services = [{ ...storeData.services[0], notificationsEnabled: false }];
    expect(page.showsNotification()).toBe(false);
    expect(page.pageSeesGranted()).toBe(false);
  });
});
