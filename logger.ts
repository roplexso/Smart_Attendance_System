// src/utils/logger.ts
export function logEvent(message: string) {
  const now = new Date().toISOString();
  console.log(`[${now}] ${message}`);
}
