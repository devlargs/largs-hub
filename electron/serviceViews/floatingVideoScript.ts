// The page half of the floating YouTube player (floatingVideo.ts): pure, so it
// is unit-tested (test/floatingVideoScript.test.ts).
//
// The floating player is Chromium's own video Picture-in-Picture window: on
// top of every window, dragged and resized natively on Windows and macOS, and
// fed by the same <video> that keeps playing in the hidden YouTube view.
//
// Its "back to tab" button isn't reported to Electron, and a page can't hide
// it. What the page does see is the two buttons ending differently: the close
// (X) button pauses the video, "back to tab" leaves it playing. So the script
// watches the player close and reports which one it was with a console.debug
// line carrying a per-float random token (the token alone for "back to tab",
// the token plus PLAYER_CLOSED_SUFFIX for the close button, so main can end
// the float and let the service throttle and hibernate again), the
// way passcodeOfferScript.ts reports a login field. It runs in an isolated
// world, so the page can't read the token or its console line.

// A world id of our own, clear of Electron's (0 the page's, 999 the preload's)
// and the passcode offer's 1207.
export const FLOATING_VIDEO_WORLD_ID = 1208;

// How long after the player closes to look at the video. The close button's
// pause lands just after the leavepictureinpicture event, not before it.
export const BACK_TO_TAB_SETTLE_MS = 300;

// Appended to the token when the player was closed with its close button
const PLAYER_CLOSED_SUFFIX = ":closed";

/**
 * Floats the page's playing video. Resolves true when the video is floating
 * (or already was), false when there was nothing playing to float.
 */
export function buildFloatVideoScript(token: string): string {
  return `
(async () => {
  const TOKEN = ${JSON.stringify(token)};
  const video = document.querySelector("video.html5-main-video") || document.querySelector("video");
  if (!video || video.paused || video.ended || video.readyState < 2) return false;
  if (document.pictureInPictureElement === video) return true;
  if (!document.pictureInPictureEnabled || video.disablePictureInPicture) return false;
  try {
    await video.requestPictureInPicture();
  } catch {
    return false;
  }
  video.addEventListener(
    "leavepictureinpicture",
    () => {
      setTimeout(() => {
        if (!video.paused && !video.ended) console.debug(TOKEN);
        else console.debug(TOKEN + ${JSON.stringify(PLAYER_CLOSED_SUFFIX)});
      }, ${BACK_TO_TAB_SETTLE_MS});
    },
    { once: true },
  );
  return true;
})()
`;
}

/** Puts a floating video back into its page. */
export const EXIT_FLOAT_SCRIPT = `
(() => {
  if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
})()
`;

/** Whether a console line from the view is this float's "back to tab" report. */
export function isBackToTabMessage(message: unknown, token: string | undefined): boolean {
  return typeof message === "string" && !!token && message === token;
}

/** Whether a console line from the view is this float's "closed with X" report. */
export function isPlayerClosedMessage(message: unknown, token: string | undefined): boolean {
  return typeof message === "string" && !!token && message === token + PLAYER_CLOSED_SUFFIX;
}
