import posthog from 'posthog-js';

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, data?: EventData) => void;
    };
  }
}

// Sends a custom event to both Umami (kept during the switch-over) and PostHog.
// Both are no-ops when their script isn't loaded: blocked, still loading, or
// dev mode (Umami isn't rendered and PostHog isn't initialised outside
// production; see app/layout.tsx and instrumentation-client.ts).
export function track(eventName: string, data?: EventData) {
  if (typeof window === 'undefined') return;
  window.umami?.track(eventName, data);
  if (posthog.__loaded) posthog.capture(eventName, data);
}
