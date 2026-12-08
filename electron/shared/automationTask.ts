import type { AutomationTask } from "./types";

// Shared by main (what counts as running automation) and the panel (Dismiss
// instead of Stop). Pure: compiled into both bundles.

/**
 * A scheduled message that will never fire again (missed while the app was
 * closed, or given up on as not sent): kept listed only so the user sees why,
 * until they dismiss it (issue #178). It isn't running automation, so it
 * mustn't keep its service from hibernating or ask before disabling it.
 */
export function isDormantTask(task: Pick<AutomationTask, "spec" | "nextFireAt">): boolean {
  return task.spec.type === "sendChat" && task.nextFireAt === null;
}

/** Longest emoji an emoji burst accepts, and so the longest one remembered (#202). */
export const MAX_EMOJI_LENGTH = 100;
