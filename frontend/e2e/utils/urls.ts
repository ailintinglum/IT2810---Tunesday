export const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:5173";
const BASE_PATH = (process.env.PLAYWRIGHT_APP_BASE ?? "/project2").replace(/\/?$/, "/");

export function appUrl(path = "/") {
  const sanitized = path.startsWith("/") ? path.slice(1) : path;
  return `${BASE_URL}${BASE_PATH}${sanitized}`;
}
