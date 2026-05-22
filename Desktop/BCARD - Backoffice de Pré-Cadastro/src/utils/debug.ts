const PREFIX = '[BCARD]';

/** Logs só em desenvolvimento (`npm run dev`). Nunca loga a API key completa. */
export function devLog(message: string, data?: unknown): void {
  if (!import.meta.env.DEV) return;
  if (data !== undefined) {
    console.log(PREFIX, message, data);
  } else {
    console.log(PREFIX, message);
  }
}

export function devWarn(message: string, data?: unknown): void {
  if (!import.meta.env.DEV) return;
  if (data !== undefined) {
    console.warn(PREFIX, message, data);
  } else {
    console.warn(PREFIX, message);
  }
}

export function maskApiKey(key: string): string {
  if (!key) return '(vazia)';
  if (key.length <= 8) return '****';
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}
