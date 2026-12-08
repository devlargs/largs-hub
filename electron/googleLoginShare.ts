import { Session, session } from "electron";
import { store } from "./store";
import { servicePartition } from "./partitions";
import {
  GOOGLE_SIGN_IN_COOKIE,
  hasGoogleSignIn,
  isGoogleLoginCookie,
  isGoogleSignInCookie,
  pickGoogleLoginSource,
  toCookieToSet,
} from "./googleLogin";

// Starts a new service (added here, or synced from another computer through
// cloudApply.ts) signed in to Google, with the login of the service the
// user last signed in to Google from (googleLogin.ts has the rules). An
// existing service gets the same login when it opens Google's sign-in page
// without one of its own; a service already signed in keeps its account, so
// different services can still use different Google accounts.

const tracked = new WeakSet<Session>();

/**
 * Remembers this service as the latest Google sign-in whenever its partition
 * gains a new Google account cookie. Once per session: views are recreated
 * after hibernation, the session isn't.
 */
export function trackGoogleSignIns(ses: Session, serviceId: string): void {
  if (tracked.has(ses)) return;
  tracked.add(ses);
  ses.cookies.on("changed", (_event, cookie, cause, removed) => {
    if (removed || cause !== "inserted" || !isGoogleSignInCookie(cookie)) return;
    store.set("lastGoogleSignInServiceId", serviceId);
  });
}

/**
 * Copies the latest Google login into `newServiceId`'s partition. Call before
 * the service's view first loads. Best-effort: a failure leaves the new
 * service signed out, as it always used to be.
 */
export async function seedGoogleLogin(newServiceId: string): Promise<void> {
  await copyGoogleLogin(newServiceId);
}

const sharing = new Set<string>();

/**
 * Copies the latest Google login into an existing service that has none, when
 * it opens Google's sign-in page (issue #156: Reddit's "Continue with Google"
 * asked for the account Gmail was already signed in to). A service signed in
 * to its own Google account is left alone. Resolves true when cookies were
 * copied, so the caller can reload the sign-in page to pick them up.
 */
export async function shareGoogleLoginOnSignIn(serviceId: string): Promise<boolean> {
  if (sharing.has(serviceId)) return false;
  sharing.add(serviceId);
  try {
    if (await isSignedIn(serviceId)) return false;
    return await copyGoogleLogin(serviceId);
  } catch (err) {
    console.warn("[googleLogin] could not share the Google login:", err);
    return false;
  } finally {
    sharing.delete(serviceId);
  }
}

async function isSignedIn(serviceId: string): Promise<boolean> {
  const ses = session.fromPartition(servicePartition(serviceId));
  return hasGoogleSignIn(await ses.cookies.get({ name: GOOGLE_SIGN_IN_COOKIE }));
}

/** Copies the chosen source's Google cookies into `targetId`; true if any were. */
async function copyGoogleLogin(targetId: string): Promise<boolean> {
  try {
    const others = store.get("services").filter((s) => s.id !== targetId);
    const signedIn = await Promise.all(
      others.map(async (s) => ({ id: s.id, signedIn: await isSignedIn(s.id) })),
    );
    const sourceId = pickGoogleLoginSource(signedIn, store.get("lastGoogleSignInServiceId"));
    if (!sourceId) return false;

    const source = session.fromPartition(servicePartition(sourceId));
    const target = session.fromPartition(servicePartition(targetId));
    const cookies = (await source.cookies.get({})).filter(isGoogleLoginCookie);
    const results = await Promise.allSettled(
      cookies.map((c) => target.cookies.set(toCookieToSet(c))),
    );
    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed) console.warn(`[googleLogin] ${failed} of ${cookies.length} cookies not copied`);
    await target.cookies.flushStore();
    return failed < cookies.length;
  } catch (err) {
    console.warn("[googleLogin] could not copy the Google login:", err);
    return false;
  }
}
