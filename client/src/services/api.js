const API_BASE_URL = 'http://localhost:5000/api/v1';

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('tenantos_access_token');
    const subdomain = localStorage.getItem('tenantos_subdomain');

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(subdomain && { 'x-tenant-subdomain': subdomain }),
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    // Safely read the server response
    const responseText = await response.text();

    let data = {};

    try {
        data = responseText ? JSON.parse(responseText) : {};
    } catch {
        data = {};
    }

    // Handle unsuccessful responses
    if (!response.ok) {
        const errorMessage =
            data.error && data.error.message ?
            data.error.message :
            data.message || 'Something went wrong';

        const error = new Error(errorMessage);
        error.status = response.status;

        throw error;
    }

    return data;
}