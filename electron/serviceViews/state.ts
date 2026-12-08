import { BrowserWindow, WebContentsView } from "electron";

// Runtime state shared by the serviceViews modules. window/ owns the window
// and the UI layer, and main.ts injects them via initServiceViews; everything else here
// is per-view bookkeeping that lives only as long as the process.

export interface ServiceViewDeps {
  getMainWindow(): BrowserWindow | null;
  getUiView(): WebContentsView | null;
  openLinkPreview(url: string): void;
  // Locking closes the preview: it's a native view drawn above the lock screen
  closeLinkPreview(): void;
  // Every key a service view sees, for the Ctrl shortcut hints
  onKeyInput(input: Electron.Input): void;
}

let deps: ServiceViewDeps | null = null;

export function initServiceViews(d: ServiceViewDeps) {
  deps = d;
}

export function getDeps(): ServiceViewDeps | null {
  return deps;
}

export const serviceViews = new Map<string, WebContentsView>();

// When each service view last stopped being the active one — drives hibernation
// of idle views. The active view is exempt and carries no entry while active.
export const serviceLastActive = new Map<string, number>();

// YouTube views whose video is in the floating player (floatingVideo.ts), each
// with the token its reports carry and whether the in-app player is on screen
// yet (it is once the page script has turned the page into the player). Here rather than in
// floatingVideo.ts so throttling and hibernation can read it without importing
// the module that switches views.
export const floatingVideos = new Map<string, { token: string; shown: boolean }>();

// YouTube views whose video was floating when the workspace locked: the
// player closes, but the video keeps playing in the hidden page and is still
// heard until unlock (issue #201, sound.ts). Cleared on unlock.
export const playingThroughLock = new Set<string>();

export function isVideoFloating(serviceId: string): boolean {
  return floatingVideos.has(serviceId);
}

export const viewState = {
  activeServiceId: null as string | null,
  windowFocused: true,
  // Z-order rule (see CLAUDE.md): overlays can't reliably stack above service
  // views on Windows, so React modals hide the active view instead.
  // While the workspace is locked no service view may be on screen, whatever the
  // renderer asks for — the lock screen draws in the UI view, and a service view
  // would sit on top of it (issue #102).
  viewsSuppressed: false,
};

/** The session partition a service's view, call window and downloads share. */
export function partitionFor(serviceId: string): string {
  return `persist:service-${serviceId}`;
}

export function getServiceView(serviceId: string): WebContentsView | undefined {
  return serviceViews.get(serviceId);
}

export function getActiveServiceId(): string | null {
  return viewState.activeServiceId;
}

export function isWindowFocused(): boolean {
  return viewState.windowFocused;
}
