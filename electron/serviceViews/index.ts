// Service-view lifecycle: creation (with UA spoofing, permission policy,
// notification extraction, popup handling), show/hide switching, hibernation,
// and layout. These modules own all per-view runtime state; window/ owns the
// window and UI layer, and main.ts injects them via initServiceViews.
//
//   state.ts        shared runtime state + the deps main injects
//   create.ts       building a view: session, UA, permissions, popups, keys
//   visibility.ts   switching, hiding, lock suppression, focus/blur, teardown
//   hibernation.ts  idle-view sweep
//   layout.ts       view bounds, find-bar strip, automation split
//   findZoom.ts     find in page, per-service zoom
//   polling.ts      badge extraction and its poll rate
//   phoneStatus.ts  Google Messages: the paired phone's battery / connection
//   overlays.ts     blur / privacy overlays
//   sound.ts        Sound switch + lock: page audio and notification sounds
//   callWindow.ts   Messenger call popup window + Call Cycle hooks
//   cycleCallWindows.ts  where a cycle's call popup sits, and behind the lock
//   automationThrottling.ts  views running automation skip background throttling
//   floatingVideo.ts  YouTube's video in an in-app floating player while you're elsewhere
//   contextMenu.ts  native right-click menu
//   scripts.ts      injected page scripts (pure, snapshot-tested)

export { initServiceViews, getServiceView, getActiveServiceId, isWindowFocused } from "./state";
export { getPhoneStatuses } from "./phoneStatus";
export {
  setAutomationSplitOpen,
  getAutomationPanelWidth,
  pushAutomationWidth,
  setFindBarOpen,
  repositionActiveView,
} from "./layout";
export {
  findInService,
  stopFindInService,
  getServiceZoom,
  setServiceZoom,
  stepServiceZoom,
} from "./findZoom";
export {
  applyBlurToView,
  removeBlurFromView,
  applyPrivacyToView,
  removePrivacyFromView,
  refreshPrivacyOverlays,
} from "./overlays";
export { applyServiceSound } from "./sound";
export { refreshPollRates, setWindowMinimized, watchPowerForPolling } from "./polling";
export { armAutomationCall, closeCallWindow, monitorCallForAnswer } from "./callWindow";
export {
  setViewsSuppressed,
  setActiveViewVisible,
  setServiceLayerVisible,
  handleWindowFocus,
  handleWindowBlur,
  showService,
  hideActiveService,
  destroyServiceView,
  preloadServices,
  wakeServiceView,
  clearAllViewState,
  isAnyServiceAudible,
} from "./visibility";
export { refreshAutomationThrottling } from "./automationThrottling";
export { startHibernationSweep, stopHibernationSweep } from "./hibernation";
