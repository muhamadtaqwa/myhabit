import AsyncStorage from '@react-native-async-storage/async-storage';

export const DEFAULT_API_BASE_URL = 'https://myhabit.annuur.id/api/v1';
const API_URL_STORAGE_KEY = 'myhabit_api_base_url';

let cachedBaseUrl = null;

export function normalizeBaseUrl(rawUrl) {
    const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
    if (!trimmed) return DEFAULT_API_BASE_URL;
    if (trimmed.endsWith('/api/v1')) return trimmed;
    if (trimmed.endsWith('/api')) return `${trimmed}/v1`;
    return `${trimmed}/api/v1`;
}

export async function getApiBaseUrl() {
    if (cachedBaseUrl) return cachedBaseUrl;
    try {
        const stored = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
        cachedBaseUrl = stored ? normalizeBaseUrl(stored) : DEFAULT_API_BASE_URL;
    } catch {
        cachedBaseUrl = DEFAULT_API_BASE_URL;
    }
    return cachedBaseUrl;
}

export async function setApiBaseUrl(url) {
    const normalized = normalizeBaseUrl(url);
    cachedBaseUrl = normalized;
    try {
        if (!url || !url.trim() || normalized === DEFAULT_API_BASE_URL) {
            await AsyncStorage.removeItem(API_URL_STORAGE_KEY);
        } else {
            await AsyncStorage.setItem(API_URL_STORAGE_KEY, normalized);
        }
    } catch {
        // Ignore storage write error
    }
    return normalized;
}
