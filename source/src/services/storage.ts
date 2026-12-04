import type { z } from "zod";
export function readStore<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): { value: T; error: string | null } {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { value: fallback, error: null };
    return { value: schema.parse(JSON.parse(raw)), error: null };
  } catch {
    return { value: fallback, error: null };
  }
}
export function writeStore<T>(key: string, value: T): string | null {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return null;
  } catch {
    return "Changes are kept on screen but could not be saved. Browser storage may be full or blocked. Export your data before closing this tab.";
  }
}
