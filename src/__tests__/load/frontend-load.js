import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
    stages: [
        // Ramp-up: gradually increase load
        { duration: '30s', target: 20 },   // Ramp up to 20 users over 30s
        { duration: '1m', target: 50 },    // Stay at 50 users for 1 minute
        { duration: '30s', target: 100 },  // Ramp up to 100 users over 30s
        { duration: '2m', target: 100 },   // Stay at 100 users for 2 minutes
        { duration: '30s', target: 0 },    // Ramp down to 0 users
    ],
    thresholds: {
        http_req_duration: ['p(95)<100', 'p(99)<300'], // Ajustado basado en resultados: P95 < 100ms, P99 < 300ms
        http_req_failed: ['rate<0.05'],                 // Ajustado: Error rate under 5% (más estricto)
        errors: ['rate<0.02'],                          // Ajustado: Custom error rate under 2%
    },
};

// Test scenarios
export default function () {
    const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

    // Test 1: Homepage load
    const homeResponse = http.get(`${baseUrl}/`);
    check(homeResponse, {
        'homepage loads successfully': (r) => r.status === 200,
        'homepage loads in acceptable time': (r) => r.timings.duration < 1000,
        'homepage has correct content-type': (r) => r.headers['Content-Type'].includes('text/html'),
    });

    errorRate.add(homeResponse.status !== 200);

    sleep(1);

    // Test 2: Login page load
    const loginResponse = http.get(`${baseUrl}/login`);
    check(loginResponse, {
        'login page loads successfully': (r) => r.status === 200,
        'login page loads quickly': (r) => r.timings.duration < 800,
    });

    errorRate.add(loginResponse.status !== 200);

    sleep(1);

    // Test 3: Dashboard simulation (after authentication)
    const dashboardResponse = http.get(`${baseUrl}/dashboard`);
    check(dashboardResponse, {
        'dashboard accessible': (r) => r.status === 200 || r.status === 401, // 401 expected without auth
        'dashboard response time acceptable': (r) => r.timings.duration < 1200,
    });

    sleep(2);

    // Test 4: Static resources (CSS, JS, images)
    const assetsChecks = [
        http.get(`${baseUrl}/assets/index.css`),
        http.get(`${baseUrl}/assets/index.js`),
    ];

    assetsChecks.forEach((response, index) => {
        check(response, {
            [`asset ${index + 1} loads successfully`]: (r) => r.status === 200,
            [`asset ${index + 1} loads quickly`]: (r) => r.timings.duration < 500,
        });
        errorRate.add(response.status !== 200);
    });

    sleep(1);
}

// Setup function (runs once at the beginning)
export function setup() {
    console.log('🚀 Starting frontend load testing...');
    console.log(`Target URL: ${__ENV.BASE_URL || 'http://localhost:3000'}`);
}

// Teardown function (runs once at the end)
export function teardown(data) {
    console.log('✅ Frontend load testing completed');
}
