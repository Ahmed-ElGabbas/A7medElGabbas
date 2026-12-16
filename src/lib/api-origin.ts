/**
 * Where the site's server-side code reaches the API.
 *
 * 1. `API_INTERNAL_URL`: set by Vercel when the API is a service of this same
 *    project (see vercel.json). A private address, never typed in by hand.
 * 2. `NEXT_PUBLIC_API_URL`: an API hosted somewhere else.
 * 3. A local backend on port 3001.
 */
export const API_ORIGIN = (
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001"
).replace(/\/$/, "");
