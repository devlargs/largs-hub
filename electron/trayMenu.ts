// What the tray icon shows and offers.
//
// Closing the window used to quit the app outright, so there was no way to keep
// badges and notifications running with the window out of the way — the choice
// was "window on screen" or "not running at all" (issue #90).
//
// Pure so it can be unit-tested; the Tray itself is built in tray.ts.

import { dockBadgeText } from "./badgeImage";

export interface TrayServiceEntry {
  id: string;
  name: string;
  unread: number;
  enabled: boolean;
}

/** Services worth listing in the tray menu, in sidebar order: not disabled or hidden ones. */
export function trayServiceEntries(
  services: Array<{ id: string; name: string; enabled?: boolean; hidden?: boolean }>,
  counts: Record<string, number>,
): TrayServiceEntry[] {
  return services
    .filter((s) => s.enabled !== false && s.hidden !== true)
    .map((s) => ({
      id: s.id,
      name: s.name,
      unread: Math.max(0, counts[s.id] ?? 0),
      enabled: true,
    }));
}

/** "Largs Hub" / "Largs Hub — 3 unread" for the tray tooltip. */
export function trayTooltip(total: number, appName = "Largs Hub"): string {
  if (total <= 0) return appName;
  return `${appName} — ${total} unread`;
}

/** "Gmail" / "Gmail (3)" for a service row in the tray menu. */
export function trayServiceLabel(entry: TrayServiceEntry): string {
  return entry.unread > 0 ? `${entry.name} (${entry.unread})` : entry.name;
}

export type WindowCloseAction = "hide" | "quit";

/**
 * What a window close should do.
 *
 * Both tray behaviours default off, so the app keeps quitting on close exactly
 * as it did before unless the setting is turned on. Hiding to a tray that isn't
 * there would leave the app running with no way to reach it, so the tray has to
 * actually exist.
 */
export function windowCloseAction(closeToTray: boolean, trayAvailable: boolean): WindowCloseAction {
  return closeToTray && trayAvailable ? "hide" : "quit";
}

/** Same reasoning for minimize: only hide when there's a tray to restore from. */
export function windowMinimizeAction(
  minimizeToTray: boolean,
  trayAvailable: boolean,
): WindowCloseAction {
  return minimizeToTray && trayAvailable ? "hide" : "quit";
}

/**
 * Whether the tray menu is attached with `setContextMenu`.
 *
 * On macOS, Electron pops an attached menu up on a plain left click of the
 * menu-bar icon and never emits `click`, so the window couldn't be brought back
 * with one click as on Windows (issue #194). There the menu is opened on demand
 * from `right-click` instead. Windows (and Linux) keep the attached menu, which
 * opens on right click natively while left click fires `click`.
 */
export function trayAttachesContextMenu(platform: NodeJS.Platform): boolean {
  return platform !== "darwin";
}

export type TrayClickAction = "show" | "menu";

/** A left click shows the window; a Ctrl-click on macOS is a right click, so it opens the menu. */
export function trayClickAction(platform: NodeJS.Platform, ctrlKey: boolean): TrayClickAction {
  return platform === "darwin" && ctrlKey ? "menu" : "show";
}

export interface TrayIconChoice {
  /** File in assets/tray; Electron picks up the "@2x" file next to it. */
  file: "tray.png" | "trayUnread.png" | "trayTemplate.png";
  /** macOS template image, recoloured by the menu bar for light and dark. */
  template: boolean;
  /** Text beside the macOS menu-bar icon ("" clears it); null where setTitle doesn't exist. */
  title: string | null;
}

/**
 * The tray image for an unread total (issue #195). The icon always stays the
 * app icon: Windows adds a red dot when anything is unread (a number is
 * unreadable at 16 px and already shows in the taskbar overlay, tooltip and
 * menu), and macOS shows a one-colour template icon with the count beside it,
 * since a template image can't carry a coloured badge.
 */
export function trayIconFor(platform: NodeJS.Platform, total: number): TrayIconChoice {
  if (platform === "darwin") {
    return { file: "trayTemplate.png", template: true, title: dockBadgeText(total) };
  }
  return { file: total > 0 ? "trayUnread.png" : "tray.png", template: false, title: null };
}
