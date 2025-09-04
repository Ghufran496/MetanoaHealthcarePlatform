import posthog from 'posthog-js'

let isInitialized = false

export const initPostHog = () => {
  if (typeof window !== 'undefined' && !isInitialized && import.meta.env.VITE_POSTHOG_API_KEY) {
    posthog.init(import.meta.env.VITE_POSTHOG_API_KEY, {
      api_host: 'https://app.posthog.com',
      // Disable automatic pageview tracking to avoid conflicts with React Router
      capture_pageview: false,
      // Keep autocapture for basic tracking
      autocapture: true,
      // Use localStorage for persistence
      persistence: 'localStorage',
      // Disable debug logging to reduce console noise
      debug: false,
      // Disable survey logging
      disable_surveys: true
    })
    isInitialized = true
  }
}

// Override PostHog's console methods to suppress all logging
const originalConsoleLog = console.log;
const originalConsoleDebug = console.debug;
const originalConsoleInfo = console.info;

console.log = (...args) => {
  if (!args[0]?.includes?.('[PostHog.js]') && !args[0]?.includes?.('PostHog')) {
    originalConsoleLog.apply(console, args);
  }
};

console.debug = (...args) => {
  if (!args[0]?.includes?.('[PostHog.js]') && !args[0]?.includes?.('PostHog')) {
    originalConsoleDebug.apply(console, args);
  }
};

console.info = (...args) => {
  if (!args[0]?.includes?.('[PostHog.js]') && !args[0]?.includes?.('PostHog')) {
    originalConsoleInfo.apply(console, args);
  }
};

export { posthog }
