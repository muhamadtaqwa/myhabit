import { apiRequest } from './client';

export const authApi = {
    login: (email, password, deviceName = 'MyHabit Android') =>
        apiRequest('/auth/login', {
            method: 'POST',
            body: { email, password, device_name: deviceName },
            skipAuth: true,
        }),

    register: (name, email, password, passwordConfirmation, deviceName = 'MyHabit Android') =>
        apiRequest('/auth/register', {
            method: 'POST',
            body: {
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
                device_name: deviceName,
            },
            skipAuth: true,
        }),

    forgotPassword: (email) =>
        apiRequest('/auth/forgot-password', {
            method: 'POST',
            body: { email },
            skipAuth: true,
        }),

    me: () => apiRequest('/auth/me'),

    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};

export const habitApi = {
    getToday: (date) => apiRequest(`/today${date ? `?date=${encodeURIComponent(date)}` : ''}`),
    getManage: () => apiRequest('/habits/manage'),
    create: (data) => apiRequest('/habits', { method: 'POST', body: data }),
    update: (id, data) => apiRequest(`/habits/${id}`, { method: 'PUT', body: data }),
    remove: (id) => apiRequest(`/habits/${id}`, { method: 'DELETE' }),
    archive: (id) => apiRequest(`/habits/${id}/archive`, { method: 'POST' }),
    toggle: (id, loggedDate) =>
        apiRequest(`/habits/${id}/toggle`, {
            method: 'POST',
            body: { logged_date: loggedDate },
        }),
};

export const taskApi = {
    getAll: () => apiRequest('/tasks'),
    create: (data) => apiRequest('/tasks', { method: 'POST', body: data }),
    update: (id, data) => apiRequest(`/tasks/${id}`, { method: 'PUT', body: data }),
    toggle: (id) => apiRequest(`/tasks/${id}/toggle`, { method: 'POST' }),
    remove: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
};

export const financeApi = {
    getAll: (month, type = 'all') => {
        const params = [];
        if (month) params.push(`month=${encodeURIComponent(month)}`);
        if (type && type !== 'all') params.push(`type=${encodeURIComponent(type)}`);
        const qs = params.length > 0 ? `?${params.join('&')}` : '';
        return apiRequest(`/finance${qs}`);
    },
    create: (data) => apiRequest('/finance', { method: 'POST', body: data }),
    update: (id, data) => apiRequest(`/finance/${id}`, { method: 'PUT', body: data }),
    remove: (id) => apiRequest(`/finance/${id}`, { method: 'DELETE' }),
};

export const statsApi = {
    getAll: () => apiRequest('/stats'),
};

export const profileApi = {
    updateProfile: (data) => apiRequest('/profile', { method: 'PATCH', body: data }),
    updatePassword: (data) => apiRequest('/profile/password', { method: 'PUT', body: data }),
    deleteAccount: (password) =>
        apiRequest('/profile', { method: 'DELETE', body: { password } }),
};
