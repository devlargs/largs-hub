import type { WebContents } from "electron";
import { loadWithIdentityFor } from "../chromeIdentity";
import { signInReloadUrl } from "../googleLogin";
import { shareGoogleLoginOnSignIn } from "../googleLoginShare";
import { isSignInUrl } from "../signInIdentity";

// Reuses a Google login from another service when this one reaches Google's
// sign-in page without its own (issue #156). Covers both the service view
// (a sign-in that navigates in place) and the "Sign in with Google" popups,
// which share the view's session. Repeat calls are harmless: once the login
// is in, the service counts as signed in and nothing more is copied. The page reloads once the cookies are in,
// so Google shows the signed-in account instead of asking for an email.
export function attachGoogleLoginShare(
  contents: WebContents,
  serviceId: string,
  initialUrl?: string,
): void {
  const share = (startUrl: string) => {
    void shareGoogleLoginOnSignIn(serviceId).then((copied) => {
      if (!copied || contents.isDestroyed()) return;
      const url = signInReloadUrl(contents.getURL(), startUrl);
      if (url) void loadWithIdentityFor(contents, url);
    });
  };
  if (initialUrl && isSignInUrl(initialUrl)) share(initialUrl);
  contents.on("did-start-navigation", (details) => {
    if (details.isMainFrame && !details.isSameDocument && isSignInUrl(details.url)) {
      share(details.url);
    }
  });
}
