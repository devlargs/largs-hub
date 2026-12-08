// Whether a service view needs its blur overlay put back after a page load.
// The overlay is an element injected into the page, so every new document
// (a reload, a navigation, the load-recovery retry) starts without it, while
// window blur and showService only inject it at the moment they run. Pure, so
// it's tested on its own (test/blurPolicy.test.ts).

export interface BlurOnLoadInput {
  serviceId: string;
  activeServiceId: string | null;
  windowFocused: boolean;
  blurWhenInactive: boolean;
}

// Only the active view: a hidden view isn't on screen, and showService sets
// its blur again when it comes back.
export function shouldBlurOnLoad(input: BlurOnLoadInput): boolean {
  return (
    input.blurWhenInactive && !input.windowFocused && input.serviceId === input.activeServiceId
  );
}
