// Where the E2E suite finds the apps. Override with env vars, e.g. in CI:
//   BASE_URL=http://localhost:3000 API_BASE_URL=http://127.0.0.1:8080 npm run test:e2e:ci

/** Next.js frontend */
export const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** pickcar-API backend (also read by src/api/halClient.ts) */
export const API_BASE_URL = (process.env.API_BASE_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');

/** Users seeded by the backend with the `test` profile (DBInitialization.java) */
export const SEEDED_USERS = {
  driver: { email: 'demo@sample.app', password: 'password' },
  admin: { email: 'admin@sample.app', password: 'password' },
} as const;
