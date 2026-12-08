// Pure: turns what the "Send now" page script returned into the panel's error message.
// `null` comes from `inject` when the service view is gone; anything else that isn't a
// known result (`"error"` when executeJavaScript rejects, e.g. mid-navigation, or an
// unexpected value) means the page is loaded but the script couldn't run there.
export function sendNowError(result: unknown): string | null {
  switch (result) {
    case "sent":
      return null;
    case "no-input":
      return "Chat input not found — open a conversation first";
    case "no-send-button":
      return "Send button not found";
    case null:
      return "Service is not loaded";
    default:
      return "Could not run in the page";
  }
}
