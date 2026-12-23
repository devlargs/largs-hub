import { InternalServiceType, Service, TASKS_URL } from "../types";
import { hasOtherYouTube, isYouTubeUrl } from "@shared/youtube";
import { normalizeServiceUrl } from "./serviceUrl";
import { sortByName } from "./serviceOrder";

// What the Add / Edit service modal submits, kept pure so it can be
// unit-tested: the preset list, and turning the form into a Service.

export interface ServicePreset {
  name: string;
  url: string;
  icon: string;
  type?: InternalServiceType;
}

// Sorted by name, so the grid reads alphabetically however this literal
// happens to be ordered (issue #100). The Custom tile isn't in here — it is
// appended after the presets in the grid itself.
export const POPULAR_SERVICES: ServicePreset[] = sortByName([
  { name: "Gmail", url: "https://mail.google.com", icon: "gmail.png" },
  { name: "WhatsApp", url: "https://web.whatsapp.com", icon: "whatsapp.png" },
  { name: "Notion", url: "https://www.notion.so", icon: "notion.png" },
  { name: "Todo", url: TASKS_URL, icon: "todo.svg" },
  { name: "Reddit", url: "https://reddit.com", icon: "reddit.png" },
  { name: "Slack", url: "https://app.slack.com", icon: "slack.png" },
  { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin.png" },
  { name: "Messenger", url: "https://www.messenger.com", icon: "messenger.png" },
  { name: "Google Chat", url: "https://chat.google.com", icon: "googlechat.svg" },
  {
    name: "Google Messages",
    url: "https://messages.google.com/web",
    icon: "googlemessages.svg",
  },
  { name: "Letterboxd", url: "https://letterboxd.com", icon: "letterboxd.png" },
  { name: "YouTube", url: "https://www.youtube.com", icon: "youtube.svg" },
]);

export function filterPresets(search: string): ServicePreset[] {
  const query = search.toLowerCase();
  return POPULAR_SERVICES.filter((s) => s.name.toLowerCase().includes(query));
}

export const URL_ERROR = "Enter a web address like https://example.com";

// The workspace holds one YouTube service (main refuses a second as well,
// serviceList.ts), since its video is what the floating player shows.
export const YOUTUBE_EXISTS_ERROR = "YouTube is already in your workspace";

/** Presets that can't be added again: YouTube, once the workspace has it. */
export function unavailablePresets(services: { id: string; url: string }[]): Set<string> {
  return new Set(
    hasOtherYouTube(services)
      ? POPULAR_SERVICES.filter((p) => isYouTubeUrl(p.url)).map((p) => p.name)
      : [],
  );
}

const NEW_SERVICE_COLOR = "#06b6d4";

// "edit" changes an existing service, "custom" adds one from the name/URL/icon
// form, "preset" adds the tile picked in the grid.
export type DraftMode = "edit" | "custom" | "preset";

export interface ServiceDraft {
  mode: DraftMode;
  editingService: Service | null;
  name: string;
  url: string;
  icon: string;
  preset: ServicePreset | null;
  // The services already in the workspace, for the one-YouTube rule
  existing?: Service[];
}

// The service to submit, or why not. A failure without an error has nothing
// to say: the confirm button is disabled in that state anyway.
export type DraftResult = { ok: true; service: Service } | { ok: false; error?: string };

export function canConfirmDraft(draft: Omit<ServiceDraft, "editingService" | "icon">): boolean {
  return draft.mode === "preset"
    ? draft.preset !== null
    : draft.name.trim().length > 0 && draft.url.trim().length > 0;
}

export function resolveDraft(draft: ServiceDraft, newId: () => string): DraftResult {
  const { mode, editingService, icon } = draft;
  const name = draft.name.trim();
  const existing = draft.existing ?? [];
  // Same rule as main: only a URL that newly points at YouTube is refused, so
  // the YouTube service itself (or an older pair of them) stays editable.
  const secondYouTube = (url: string) =>
    isYouTubeUrl(url) &&
    !isYouTubeUrl(editingService?.url) &&
    hasOtherYouTube(existing, editingService?.id);

  if (mode === "custom") {
    const url = normalizeServiceUrl(draft.url);
    if (!name || !url) return { ok: false, error: URL_ERROR };
    if (secondYouTube(url)) return { ok: false, error: YOUTUBE_EXISTS_ERROR };
    return {
      ok: true,
      service: { id: newId(), name, url, icon, color: NEW_SERVICE_COLOR, notificationCount: 0 },
    };
  }

  if (mode === "edit" && editingService) {
    if (!name || !draft.url.trim()) return { ok: false };
    // Internal services (the retired Note Taker) carry a URL that is never edited
    const url = editingService.type ? editingService.url : normalizeServiceUrl(draft.url);
    // The main process would reject this and hand back the unchanged list,
    // which the renderer can't tell apart from a successful save (#78)
    if (!url) return { ok: false, error: URL_ERROR };
    if (secondYouTube(url)) return { ok: false, error: YOUTUBE_EXISTS_ERROR };
    // Never fall back to the old icon: after Remove it's the built-in icon for
    // the name, or empty.
    return { ok: true, service: { ...editingService, name, url, icon } };
  }

  const { preset } = draft;
  if (!preset) return { ok: false };
  // The grid disables the tile; this covers a list that changed under it
  if (secondYouTube(preset.url)) return { ok: false };
  return {
    ok: true,
    service: {
      id: newId(),
      name: preset.name,
      url: preset.url,
      icon: icon || preset.icon,
      color: NEW_SERVICE_COLOR,
      notificationCount: 0,
      ...(preset.type ? { type: preset.type } : {}),
    },
  };
}
