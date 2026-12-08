import { MISSED_GRACE_MS } from "../automationRestore";

// What a one-time scheduled send does after each attempt (issue #177).
//
// It used to be removed from the list the moment it fired, sent or not, so a
// missing page, no open conversation or no send button lost the message
// without a word. Now only a real send ends it; anything else is retried with
// the reason on show, for as long as a late message is still worth sending:
// the same hour restore.ts allows a message missed while the app was closed.
//
// Pure so it can be unit-tested without an Electron runtime.

/** How long to wait before trying an unsent scheduled message again. */
export const SCHEDULED_RETRY_MS = 15_000;

/** Marker left on a scheduled message that was given up on. */
export const NOT_SENT_RESULT = "not-sent";

export type ScheduledSendStep =
  { action: "done" } | { action: "retry"; delayMs: number } | { action: "give-up"; reason: string };

export function nextScheduledStep(
  result: unknown,
  scheduledAt: number,
  now: number,
  graceMs: number = MISSED_GRACE_MS,
): ScheduledSendStep {
  if (result === "sent") return { action: "done" };
  if (now - scheduledAt > graceMs) return { action: "give-up", reason: NOT_SENT_RESULT };
  return { action: "retry", delayMs: SCHEDULED_RETRY_MS };
}
