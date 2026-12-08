import type { Service } from "./shared/types";
import { hasOtherYouTube, isYouTubeUrl } from "./shared/youtube";

// Changes to the stored service list, pure so they can be unit-tested
// (test/serviceList.test.ts). The IPC handlers in ipc/services.ts validate the
// payload and store the result.

// The list with `service` appended, or null when its id is already taken or
// it would be a second YouTube service. The workspace holds one YouTube: its
// video is what the floating player shows, and two would fight over it.
export function withAddedService(services: Service[], service: Service): Service[] | null {
  if (services.some((s) => s.id === service.id)) return null;
  if (isYouTubeUrl(service.url) && hasOtherYouTube(services)) return null;
  return [...services, service];
}

// The list with `updated` in place of the service with its id, or null when
// that id isn't there or the edit would turn another service into a second
// YouTube. A list that already holds two (synced from an older version) can
// still have them renamed: only a URL that newly points at YouTube is refused.
export function withUpdatedService(services: Service[], updated: Service): Service[] | null {
  const old = services.find((s) => s.id === updated.id);
  if (!old) return null;
  const becomesYouTube = isYouTubeUrl(updated.url) && !isYouTubeUrl(old.url);
  if (becomesYouTube && hasOtherYouTube(services, updated.id)) return null;
  return services.map((s) => (s.id === updated.id ? updated : s));
}

// The services in the order of `serviceIds`. Ids that don't match a service
// are skipped, and so are services whose id isn't listed.
export function reorderServices(services: Service[], serviceIds: string[]): Service[] {
  return serviceIds
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is Service => s !== undefined);
}

// The service to reopen on launch: the stored id, if that service still
// exists and is enabled. A stale id never reaches the UI.
export function lastActiveServiceId(stored: unknown, services: Service[]): string | null {
  if (typeof stored !== "string") return null;
  const service = services.find((s) => s.id === stored);
  return service && service.enabled !== false ? service.id : null;
}
