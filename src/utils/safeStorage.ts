/**
 * A safe localStorage wrapper that provides in-memory fallback
 * in case localStorage is blocked by sandbox iframe restrictions or private browsing.
 */

// In-memory fallback dictionary
const memoryFallback: Record<string, string> = {};

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      const value = localStorage.getItem(key);
      return value;
    } catch (error) {
      console.warn(`[safeStorage] Error reading key "${key}" from localStorage. Using memory fallback.`, error);
      return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : null;
    }
  },

  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn(`[safeStorage] Error writing key "${key}" to localStorage. Falling back to memory storage.`, error);
      memoryFallback[key] = value;
    }
  },

  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn(`[safeStorage] Error removing key "${key}" from localStorage. Deleting from memory fallback.`, error);
      if (key in memoryFallback) {
        delete memoryFallback[key];
      }
    }
  },

  clear: (): void => {
    try {
      localStorage.clear();
    } catch (error) {
      console.warn(`[safeStorage] Error clearing localStorage. Clearing memory fallback.`, error);
      for (const key in memoryFallback) {
        delete memoryFallback[key];
      }
    }
  }
};
