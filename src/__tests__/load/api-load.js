import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('api_errors');
const successfulLogins = new Counter('successful_logins');
const failedLogins = new Counter('failed_logins');

// Load testing configuration
export const options = {
    stages: [
        { duration: '30s', target: 10 },   // Warm up
        { duration: '1m', target: 30 },    // Normal load
        { duration: '30s', target: 60 },   // Peak load
        { duration: '1m', target: 60 },    // Sustained peak
        { duration: '30s', target: 0 },    // Cool down
    ],
    thresholds: {
        http_req_duration: ['p(50)<50', 'p(95)<200', 'p(99)<500'],  // Ajustado: APIs más rápidas
        http_req_failed: ['rate<0.02'],                             // Ajustado: Error rate under 2%
        api_errors: ['rate<0.01'],                                  // Ajustado: API errors under 1%
    },
};

// API endpoints
const API_BASE = __ENV.API_BASE || 'http://localhost:3001/api';
const endpoints = {
    auth: `${API_BASE}/auth`,
    users: `${API_BASE}/users`,
    preferences: `${API_BASE}/preferences`,
    dashboard: `${API_BASE}/dashboard`,
};

// Test data
const testUsers = [
    { email: 'user1@test.com', password: 'password123' },
    { email: 'user2@test.com', password: 'password123' },
    { email: 'user3@test.com', password: 'password123' },
    { email: 'admin@test.com', password: 'admin123' },
];

export default function () {
    // Select random user for this iteration
    const user = testUsers[Math.floor(Math.random() * testUsers.length)];

    // Test 1: Authentication API
    const loginPayload = JSON.stringify({
        email: user.email,
        password: user.password,
    });

    const loginParams = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const loginResponse = http.post(`${endpoints.auth}/login`, loginPayload, loginParams);

    const loginSuccess = check(loginResponse, {
        'login API responds successfully': (r) => r.status === 200 || r.status === 201,
        'login API responds quickly': (r) => r.timings.duration < 300,
        'login returns token': (r) => {
            try {
                const body = JSON.parse(r.body);
                return body.token !== undefined;
            } catch {
                return false;
            }
        },
    });

    if (loginSuccess) {
        successfulLogins.add(1);
    } else {
        failedLogins.add(1);
        errorRate.add(1);
    }

    // Extract token for subsequent requests
    let token = null;
    if (loginResponse.status === 200) {
        try {
            const loginData = JSON.parse(loginResponse.body);
            token = loginData.token;
        } catch (e) {
            console.error('Failed to parse login response');
        }
    }

    sleep(0.5);

    // Test 2: User Profile API (if authenticated)
    if (token) {
        const authHeaders = {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        };

        const profileResponse = http.get(`${endpoints.users}/profile`, authHeaders);
        check(profileResponse, {
            'profile API responds successfully': (r) => r.status === 200,
            'profile API responds quickly': (r) => r.timings.duration < 200,
            'profile returns user data': (r) => {
                try {
                    const body = JSON.parse(r.body);
                    return body.email !== undefined;
                } catch {
                    return false;
                }
            },
        });

        errorRate.add(profileResponse.status !== 200);

        sleep(0.3);

        // Test 3: User Preferences API
        const preferencesResponse = http.get(`${endpoints.preferences}`, authHeaders);
        check(preferencesResponse, {
            'preferences API responds successfully': (r) => r.status === 200,
            'preferences API responds quickly': (r) => r.timings.duration < 150,
        });

        errorRate.add(preferencesResponse.status !== 200);

        sleep(0.3);

        // Test 4: Dashboard Data API
        const dashboardResponse = http.get(`${endpoints.dashboard}/data`, authHeaders);
        check(dashboardResponse, {
            'dashboard API responds successfully': (r) => r.status === 200,
            'dashboard API responds quickly': (r) => r.timings.duration < 500,
        });

        errorRate.add(dashboardResponse.status !== 200);

        sleep(0.5);

        // Test 5: Update Preferences (POST)
        const updatePayload = JSON.stringify({
            theme: Math.random() > 0.5 ? 'dark' : 'light',
            language: Math.random() > 0.5 ? 'en' : 'es',
            notifications: Math.random() > 0.5,
        });

        const updateResponse = http.post(`${endpoints.preferences}`, updatePayload, authHeaders);
        check(updateResponse, {
            'preferences update responds successfully': (r) => r.status === 200,
            'preferences update responds quickly': (r) => r.timings.duration < 300,
        });

        errorRate.add(updateResponse.status !== 200);
    }

    sleep(1);
}

export function setup() {
    console.log('🔥 Starting API load testing...');
    console.log(`API Base URL: ${API_BASE}`);
    console.log(`Test users: ${testUsers.length}`);
}

export function teardown(data) {
    console.log('✅ API load testing completed');
    console.log(`Successful logins: ${successfulLogins.count}`);
    console.log(`Failed logins: ${failedLogins.count}`);
}
