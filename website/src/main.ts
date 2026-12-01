import "./tokens.css";
import "./style.css";

type Os = "win" | "mac-arm" | "mac-x64";

const REPO = "devlargs/largs-hub";

interface UaDataNavigator extends Navigator {
  userAgentData?: { platform?: string };
}

/**
 * Best guess at the visitor's OS, so their download is the primary button.
 * Browsers on Apple Silicon still report an Intel Mac in the UA string, so a
 * Mac defaults to Apple Silicon (what Apple has sold since 2020); the Intel
 * build stays one click away.
 */
function detectOs(): Os | null {
  const nav = navigator as UaDataNavigator;
  const platform = (nav.userAgentData?.platform ?? navigator.platform ?? "").toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  if (platform.includes("win") || ua.includes("windows")) return "win";
  if (platform.includes("mac") || ua.includes("mac os")) return "mac-arm";
  return null;
}

function promoteDownload(os: Os): void {
  const group = document.querySelector<HTMLElement>("[data-downloads]");
  const button = group?.querySelector<HTMLAnchorElement>(`[data-os="${os}"]`);
  if (!group || !button) return;
  group.querySelectorAll(".btn-primary").forEach((el) => el.classList.remove("btn-primary"));
  button.classList.add("btn-primary");
  group.prepend(button);
}

/** Shows the real latest version next to the download buttons. */
async function showLatestVersion(): Promise<void> {
  const label = document.querySelector<HTMLElement>("[data-version]");
  if (!label) return;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const data: unknown = await res.json();
    const tag = (data as { tag_name?: unknown }).tag_name;
    if (typeof tag === "string" && /^v\d+\.\d+\.\d+$/.test(tag)) label.textContent = tag;
  } catch {
    // Offline or rate limited: keep the generic "Latest release" label.
  }
}

const os = detectOs();
if (os) promoteDownload(os);
void showLatestVersion();
