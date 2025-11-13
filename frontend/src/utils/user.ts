export const USER_KEY = "tunesday:userId";

export function generateUuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    // eslint-disable-next-line no-bitwise
    const r = (Math.random() * 16) | 0;
    // eslint-disable-next-line no-bitwise
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateUserId(): string {
  try {
    const existing = localStorage.getItem(USER_KEY);
    if (existing) return existing;
    const id = generateUuid();
    localStorage.setItem(USER_KEY, id);
    return id;
  } catch (e) {
    // In environments without localStorage (SSR/tests), fall back to a generated id in memory
    return generateUuid();
  }
}

export function resetUserId(): string {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {}
  return getOrCreateUserId();
}
