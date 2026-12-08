import { planTaskRestore, restorableTasks } from "../automationRestore";
import { deps, pushUpdate, tasks } from "./runtime";
import { holdTask, stopTask } from "./lifecycle";
import { launchTask } from "./tasks";

// Bringing tasks back after a restart, and after the timers drifted in sleep.

// How late a task must be before the overdue sweep counts its timer as drifted.
const OVERDUE_SLACK_MS = 30_000;

// Rehydrate tasks stored by the previous run. Called once views exist — a
// task needs a live service view to inject into, so restoring before that
// would tear everything down again immediately.
export function restorePersistedTasks() {
  const stored = restorableTasks(deps().loadPersistedTasks(), deps().getServiceIds());
  if (stored.length === 0) {
    // Still write back: this clears tasks whose service has since been removed.
    deps().savePersistedTasks([]);
    return;
  }

  const now = Date.now();
  for (const task of stored) {
    const plan = planTaskRestore(task, now);
    if (plan.action === "drop") {
      // Not sent, but kept listed (and stored) with the reason until the user
      // dismisses it. A one-off notice at launch reached no one: the panel
      // isn't open yet (issue #178).
      holdTask(task, plan.reason);
      continue;
    }
    if (plan.action === "fire-now") {
      // Late is better than never for a one-shot send, but only just — fire
      // it right away rather than re-arming for tomorrow.
      launchTask(task.serviceId, task.spec, { fireAt: now });
    } else {
      launchTask(
        task.serviceId,
        task.spec,
        plan.delayMs > 0 ? { fireAt: now + plan.delayMs } : undefined,
      );
    }
  }

  pushUpdate();
}

// Long timers don't survive OS sleep accurately — a setTimeout armed for
// 21:00 can come back from suspend having lost hours. Re-checked on the wall
// clock periodically and on resume; anything overdue fires now.
export function sweepOverdue() {
  const now = Date.now();
  for (const task of [...tasks.values()]) {
    if (task.nextFireAt === null || task.nextFireAt > now) continue;
    // More than a slack window late means the timer really did drift.
    if (now - task.nextFireAt < OVERDUE_SLACK_MS) continue;
    if (task.spec.type !== "sendChat") continue; // loops self-correct
    // Already fired and retrying on a short timer; relaunching would restart
    // its grace window.
    if (task.lastResult !== undefined) continue;
    const { serviceId, spec } = task;
    stopTask(task.id);
    launchTask(serviceId, spec, { fireAt: now });
  }
}
