import { INITIAL_APP_STATE } from '../data/seedData';
const STORAGE_KEY = 'rentease_app_state_v1';
export function loadAppState() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return INITIAL_APP_STATE;
    }
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APP_STATE));
            return INITIAL_APP_STATE;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.users) ||
            !Array.isArray(parsed.properties) ||
            !Array.isArray(parsed.bookings)) {
            return INITIAL_APP_STATE;
        }
        return {
            users: parsed.users,
            properties: parsed.properties,
            bookings: parsed.bookings,
            currentUserId: parsed.currentUserId ?? null,
        };
    }
    catch {
        return INITIAL_APP_STATE;
    }
}
export function saveAppState(state) {
    if (typeof window === 'undefined' || !window.localStorage) {
        return;
    }
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    catch {
        // Ignore storage quota errors gracefully
    }
}
