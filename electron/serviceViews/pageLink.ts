// The link the right-click "Copy Page Link" item copies: the address of the
// page the service is showing (a Messenger chat, a Reddit post, a Gmail
// thread). Only web addresses qualify, so an error page, `about:blank` or a
// `data:` URL leaves the item out. Pure so it can be tested.
export function copyablePageLink(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}
