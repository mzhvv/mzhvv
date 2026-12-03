const FALLBACK_API_URL = 'http://localhost:3001/api/v1';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const env = {
  apiUrl: (configuredApiUrl || FALLBACK_API_URL).replace(/\/+$/, ''),
  /**
   * Demo mode prefills seeded passwords so the profile picker works with one
   * click. Set VITE_DEMO_MODE=false to require a typed password.
   */
  demoMode: import.meta.env.VITE_DEMO_MODE !== 'false',
} as const;
