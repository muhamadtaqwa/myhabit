import { getApiBaseUrl } from '../constants/config';

let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
    authToken = token;
}

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

export class ApiError extends Error {
    constructor(message, status, errors = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

export async function apiRequest(path, { method = 'GET', body = null, skipAuth = false } = {}) {
    const baseUrl = await getApiBaseUrl();
    const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

    const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    };

    if (!skipAuth && authToken) {
        headers.Authorization = `Bearer ${authToken}`;
    }

    let response;
    try {
        response = await fetch(url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError(
            'Tidak dapat terhubung ke server. Periksa koneksi internet atau alamat server API.',
            0
        );
    }

    let payload = null;
    try {
        payload = await response.json();
    } catch {
        payload = null;
    }

    if (!response.ok) {
        if (response.status === 401 && !skipAuth && unauthorizedHandler) {
            unauthorizedHandler();
        }

        const firstValidationError =
            payload?.errors && typeof payload.errors === 'object'
                ? Object.values(payload.errors).flat()[0]
                : null;

        const message =
            firstValidationError ||
            payload?.message ||
            `Permintaan gagal (kode ${response.status}).`;

        throw new ApiError(message, response.status, payload?.errors || null);
    }

    return payload;
}
