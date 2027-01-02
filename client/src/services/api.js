
const API_BASE_URL = 'http://localhost:5000/api/v1';

async function makeRequest(endpoint, options, token, subdomain = null) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(subdomain && { 'x-tenant-subdomain': subdomain }),
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    const responseText = await response.text();

    let data = {};

    try {
        data = responseText ? JSON.parse(responseText) : {};
    } catch {
        data = {};
    }

    if (!response.ok) {
        const errorMessage =
            data.error?.message ||
            data.message ||
            'Something went wrong';

        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data;
}

// Tenant APIs
export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('tenantos_access_token');
    const subdomain = localStorage.getItem('tenantos_subdomain');

    return makeRequest(endpoint, options, token, subdomain);
}

// Super Admin platform APIs
export async function platformApiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('tenantos_platform_access_token');

    return makeRequest(endpoint, options, token);
}
