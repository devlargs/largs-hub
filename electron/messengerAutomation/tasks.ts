import type { TaskSpec } from "../shared/types";
import { pickNextIndex } from "../messageLists";
import { inject, pushUpdate, tasks } from "./runtime";
import { buildSendScript } from "./sendScripts";
import { platformForService } from "./callPlatforms";
import { createTask, handleMissingView } from "./lifecycle";
import { startCallCycle } from "./callCycle";
import { nextScheduledStep } from "./scheduledSend";
import { emojiBurst, nextDailyFireAt, randomDelayMs } from "./schedule";

// The task scheduler: arming and looping tasks. Timers live here in the main
// process so tasks survive page reloads and keep running while the view is
// hidden or another service is active; only the scripts in scripts.ts are
// injected into the service view, at fire time. Stopping is in lifecycle.ts,
// the call cycle in callCycle.ts, restoring after a restart in restore.ts.

// The send script for the service's platform, looked up at fire time.
// Messenger is the fallback, as in callPlatformFor.
function sendScriptFor(serviceId: string, message: string): string {
  return buildSendScript(platformForService(serviceId) ?? "messenger", message);
}

// `fireAt` is only passed by the launch-time restore, which already knows the
// moment this task was armed for; a fresh schedule works it out from HHMM.
function startSendChat(
  serviceId: string,
  spec: Extract<TaskSpec, { type: "sendChat" }>,
  fireAt?: number,
) {
  const target = fireAt ?? nextDailyFireAt(spec.time, Date.now());
  const task = createTask(serviceId, spec);
  task.status = "scheduled";
  task.nextFireAt = target;

  // Only a real send ends the task. Anything else keeps it listed with the
  // reason and tries again, within the grace window (scheduledSend.ts).
  const attempt = async () => {
    const result = await inject(serviceId, sendScriptFor(serviceId, spec.message));
    if (!tasks.has(task.id)) return; // stopped while firing
    // No view: wake it (and show "Waiting for the service to load"), or end
    // the task if the service itself is gone.
    if (result === null && handleMissingView(task.id, serviceId)) return;
    const step = nextScheduledStep(result, target, Date.now());
    if (step.action === "done") {
      tasks.delete(task.id);
    } else if (step.action === "give-up") {
      task.nextFireAt = null;
      task.lastResult = step.reason;
    } else {
      if (result !== null) task.lastResult = result;
      task.nextFireAt = Date.now() + step.delayMs;
      task.timer = setTimeout(attempt, step.delayMs);
    }
    pushUpdate();
  };
  task.timer = setTimeout(attempt, Math.max(0, target - Date.now()));
}

// Shared loop for the repeating task types: fire, then reschedule with a
// fresh delay AFTER the fire completes (matches the userscript's
// scheduleNext recursion — delays never overlap).
function startLoop(
  serviceId: string,
  spec: TaskSpec,
  getDelayMs: () => number,
  getScript: () => string,
) {
  const task = createTask(serviceId, spec);

  const scheduleNext = () => {
    const delayMs = getDelayMs();
    task.nextFireAt = Date.now() + delayMs;
    pushUpdate();
    task.timer = setTimeout(async () => {
      const result = await inject(serviceId, getScript());
      if (result === null) {
        // No view to inject into — park the task rather than losing it.
        if (handleMissingView(task.id, serviceId)) return;
        scheduleNext();
        return;
      }
      if (!tasks.has(task.id)) return; // stopped while firing
      task.fireCount++;
      task.lastResult = result;
      scheduleNext();
    }, delayMs);
  };

  scheduleNext();
}

// Arm one task's timers. Shared by the start handler and the launch-time
// restore, so a rehydrated task behaves exactly like a freshly started one.
export function launchTask(serviceId: string, taskSpec: TaskSpec, options?: { fireAt?: number }) {
  switch (taskSpec.type) {
    case "sendChatMessage":
      return; // immediate one-off, never a task
    case "sendChat":
      startSendChat(serviceId, taskSpec, options?.fireAt);
      return;
    case "sendChatInterval":
      startLoop(
        serviceId,
        taskSpec,
        () => randomDelayMs(taskSpec.fromSec, taskSpec.toSec),
        () => sendScriptFor(serviceId, taskSpec.message),
      );
      return;
    case "sendRandomFromList": {
      // The picked index is the only state the cycle carries, so the "never
      // twice in a row" rule survives across fires without touching the spec.
      let lastIndex: number | null = null;
      startLoop(
        serviceId,
        taskSpec,
        () => randomDelayMs(taskSpec.fromSec, taskSpec.toSec),
        () => {
          lastIndex = pickNextIndex(taskSpec.messages.length, lastIndex);
          return sendScriptFor(serviceId, taskSpec.messages[lastIndex]);
        },
      );
      return;
    }
    case "sendEmoji":
      startLoop(
        serviceId,
        taskSpec,
        () => randomDelayMs(taskSpec.fromSec, taskSpec.toSec),
        () => sendScriptFor(serviceId, emojiBurst(taskSpec.emoji, taskSpec.maxLength)),
      );
      return;
    case "startCallCycle":
      startCallCycle(serviceId, taskSpec);
      return;
  }
}
