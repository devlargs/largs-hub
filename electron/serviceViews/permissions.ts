import type { Session } from "electron";
import { store } from "../store";
import { isPermissionAllowed, isPermissionRequestAllowed } from "../servicePermissions";
import { viewState } from "./state";

/**
 * Deny-by-default permission policy for a service's session
 * (servicePermissions.ts). Both handlers read the service from the store on
 * every call, so flipping its Notifications, Microphone or Camera switch takes
 * effect at once. They judge the frame that's asking, not the service's URL,
 * so an auth page or third-party iframe in the view can't use the service's
 * camera and mic grant (issue #114). The session is shared with the call
 * window, which goes through the same handlers. Setting the handlers is
 * idempotent per session, so calling it again on view recreation is safe.
 *
 * Only the request handler knows about the lock: Electron asks it before
 * showing each notification, so none shows over the lock screen, while the
 * check (Notification.permission) keeps its answer.
 */
export function attachPermissionPolicy(session: Session, serviceId: string) {
  const liveService = () => store.get("services").find((s) => s.id === serviceId);
  session.setPermissionRequestHandler((_wc, permission, callback, details) => {
    const mediaTypes = "mediaTypes" in details ? (details.mediaTypes ?? []) : [];
    callback(
      isPermissionRequestAllowed(
        liveService(),
        permission,
        details.requestingUrl,
        mediaTypes,
        viewState.viewsSuppressed, // the workspace is locked, by either lock
      ),
    );
  });
  session.setPermissionCheckHandler((_wc, permission, requestingOrigin, details) =>
    isPermissionAllowed(
      liveService(),
      permission,
      requestingOrigin,
      details.mediaType ? [details.mediaType] : [],
    ),
  );
}
