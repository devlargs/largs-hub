import { afterEach, describe, expect, it, vi } from "vitest";
import { MISSED_RESULT } from "../electron/automationRestore";
import { NOT_SENT_RESULT } from "../electron/messengerAutomation/scheduledSend";
import {
  setAutomationDeps,
  tasks,
  type AutomationDeps,
} from "../electron/messengerAutomation/runtime";
import { restorePersistedTasks } from "../electron/messengerAutomation/restore";
import { stopAllForService, stopTask } from "../electron/messengerAutomation/lifecycle";
import { hasAnyAutomation, hasAutomationForService } from "../electron/messengerAutomation";
import type { AutomationTask } from "../electron/shared/types";

// Issue #178: a scheduled message missed by more than an hour while the app
// was closed used to vanish from storage at launch, with a notice sent to a
// panel that wasn't open yet.

const HOUR = 60 * 60 * 1000;

function setup(stored: AutomationTask[]) {
  let saved: AutomationTask[] = stored;
  const sent: Array<[string, unknown]> = [];
  setAutomationDeps({
    getServiceView: () => undefined,
    getServices: () => [{ id: "svc", url: "https://www.messenger.com", enabled: true }],
    getUiView: () =>
      ({
        webContents: {
          isDestroyed: () => false,
          send: (channel: string, payload: unknown) => sent.push([channel, payload]),
        },
      }) as unknown as ReturnType<AutomationDeps["getUiView"]>,
    monitorCallForAnswer: async () => false,
    closeCallWindow: () => {},
    armAutomationCall: () => {},
    setCallAudioMuted: () => {},
    getRecentEmojis: () => [],
    recordRecentEmoji: () => [],
    loadPersistedTasks: () => saved,
    savePersistedTasks: (list) => {
      saved = list;
    },
    loadPersistedAutoStops: () => [],
    savePersistedAutoStops: () => {},
    wakeServiceView: () => {},
    onTasksChanged: () => {},
    getServiceIds: () => ["svc"],
  });
  return { saved: () => saved, sent };
}

const missedTask = (overrides: Partial<AutomationTask> = {}): AutomationTask => ({
  id: "t1",
  serviceId: "svc",
  spec: { type: "sendChat", message: "hi", time: "0900" },
  status: "scheduled",
  nextFireAt: Date.now() - 7 * HOUR,
  fireCount: 0,
  createdAt: Date.now() - 20 * HOUR,
  ...overrides,
});

afterEach(() => {
  stopAllForService("svc");
  vi.useRealTimers();
});

describe("restoring a long-missed scheduled message", () => {
  it("keeps it listed and stored with the missed reason, without a countdown", () => {
    const io = setup([missedTask()]);
    restorePersistedTasks();

    const listed = [...tasks.values()];
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({ id: "t1", nextFireAt: null, lastResult: MISSED_RESULT });
    expect(listed[0].timer).toBeNull();
    expect(io.saved()).toEqual([
      expect.objectContaining({ id: "t1", nextFireAt: null, lastResult: MISSED_RESULT }),
    ]);
  });

  it("is still listed after another restart, until dismissed", () => {
    const io = setup([missedTask()]);
    restorePersistedTasks();
    tasks.clear();
    restorePersistedTasks();
    expect([...tasks.values()].map((t) => t.lastResult)).toEqual([MISSED_RESULT]);

    stopTask("t1");
    expect(io.saved()).toEqual([]);
  });

  it("keeps a message already given up on as not sent", () => {
    setup([missedTask({ nextFireAt: null, lastResult: NOT_SENT_RESULT })]);
    restorePersistedTasks();
    expect([...tasks.values()][0].lastResult).toBe(NOT_SENT_RESULT);
  });

  it("doesn't count as running automation", () => {
    setup([missedTask()]);
    restorePersistedTasks();
    expect(tasks.size).toBe(1);
    expect(hasAutomationForService("svc")).toBe(false);
    expect(hasAnyAutomation()).toBe(false);
  });
});
