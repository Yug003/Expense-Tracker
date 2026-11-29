export const STORAGE_KEYS = {
  TRANSACTIONS: 'expense_tracker_transactions',
  BUDGETS: 'expense_tracker_budgets',
  PROFILE: 'expense_tracker_profile',
  PREFERENCES: 'expense_tracker_preferences',
};

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return { exists: false, data: fallbackValue };
    }
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) {
      return { exists: false, data: fallbackValue };
    }
    return { exists: true, data: parsed };
  } catch (error) {
    console.warn(`Failed to read localStorage key "${key}", falling back safely:`, error);
    return { exists: false, data: fallbackValue };
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to write localStorage key "${key}":`, error);
    return false;
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to remove localStorage key "${key}":`, error);
    return false;
  }
}
