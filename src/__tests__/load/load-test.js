import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics for comprehensive load testing
const errorRate = new Rate('errors');
const pageLoadTime = new Trend('page_load_time');
const apiResponseTime = new Trend('api_response_time');

// Comprehensive load testing configuration
export const options = {
    scenarios: {
        // Scenario 1: Constant user load
        constant_users: {
            executor: 'constant-vus',
            vus: 20,
            duration: '2m',
            gracefulStop: '30s',
        },
        // Scenario 2: Spike testing
        spike_test: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '10s', target: 5 },
                { duration: '10s', target: 50 },  // Spike
                { duration: '10s', target: 5 },
            ],
            gracefulRampDown: '30s',
            startTime: '2m',
        },
        // Scenario 3: Stress testing
        stress_test: {
            executor: 'ramping-arrival-rate',
            startRate: 1,
            timeUnit: '1s',
            preAllocatedVUs: 50,
            maxVUs: 100,
            stages: [
                { duration: '30s', target: 10 },
                { duration: '1m', target: 50 },
                { duration: '30s', target: 100 },
                { duration: '1m', target: 100 },
                { duration: '30s', target: 0 },
            ],
            startTime: '4m',
        },
    },
    thresholds: {
        // Performance requirements
        http_req_duration: [
            'p(50)<300',   // 50% of requests under 300ms
            'p(95)<800',   // 95% of requests under 800ms
            'p(99)<1500',  // 99% of requests under 1.5s
        ],
        http_req_failed: ['rate<0.1'],    // Error rate under 10%
        errors: ['rate<0.05'],            // Custom error rate under 5%
        page_load_time: ['p(95)<2000'],   // Page load under 2s
        api_response_time: ['p(95)<500'], // API responses under 500ms
    },
};

// Environment configuration
const config = {
    baseUrl: __ENV.BASE_URL || 'http://localhost:3000',
    apiUrl: __ENV.API_BASE || 'http://localhost:3001/api',
    userCount: 50,
};

// User journey simulation
export default function () {
    const testScenarios = [
        homePageJourney,
        userAuthenticationJourney,
        dashboardJourney,
        preferencesJourney,
        staticResourcesJourney,
    ];

    // Randomly select a user journey
    const scenario = testScenarios[Math.floor(Math.random() * testScenarios.length)];
    scenario();
}

// Journey 1: Homepage and navigation
function homePageJourney() {
    const startTime = Date.now();

    // Load homepage
    const homeResponse = http.get(`${config.baseUrl}/`);
    const homeSuccess = check(homeResponse, {
        'homepage loads': (r) => r.status === 200,
        'homepage has content': (r) => r.body.length > 1000,
        'homepage loads quickly': (r) => r.timings.duration < 1000,
    });

    pageLoadTime.add(homeResponse.timings.duration);
    errorRate.add(!homeSuccess);

    sleep(1);

    // Navigate to about page
    const aboutResponse = http.get(`${config.baseUrl}/about`);
    check(aboutResponse, {
        'about page loads': (r) => r.status === 200,
        'about page loads quickly': (r) => r.timings.duration < 800,
    });

    sleep(2);
}

// Journey 2: User authentication flow
function userAuthenticationJourney() {
    // Load login page
    const loginPageResponse = http.get(`${config.baseUrl}/login`);
    check(loginPageResponse, {
        'login page loads': (r) => r.status === 200,
        'login page loads quickly': (r) => r.timings.duration < 600,
    });

    sleep(1);

    // Simulate login API call
    const loginPayload = JSON.stringify({
        email: `user${Math.floor(Math.random() * config.userCount)}@test.com`,
        password: 'password123',
    });

    const loginResponse = http.post(
        `${config.apiUrl}/auth/login`,
        loginPayload,
        { headers: { 'Content-Type': 'application/json' } }
    );

    const loginTime = loginResponse.timings.duration;
    apiResponseTime.add(loginTime);

    check(loginResponse, {
        'login API responds': (r) => r.status === 200 || r.status === 401,
        'login API is fast': (r) => r.timings.duration < 400,
    });

    sleep(2);
}

// Journey 3: Dashboard interaction
function dashboardJourney() {
    // Simulate authenticated user accessing dashboard
    const headers = {
        'Authorization': 'Bearer mock-jwt-token',
        'Content-Type': 'application/json',
    };

    // Load dashboard page
    const dashboardResponse = http.get(`${config.baseUrl}/dashboard`, { headers });
    check(dashboardResponse, {
        'dashboard accessible': (r) => r.status === 200 || r.status === 401,
        'dashboard loads reasonably': (r) => r.timings.duration < 1200,
    });

    sleep(1);

    // Load dashboard data
    const dataResponse = http.get(`${config.apiUrl}/dashboard/data`, { headers });
    apiResponseTime.add(dataResponse.timings.duration);

    check(dataResponse, {
        'dashboard data loads': (r) => r.status === 200 || r.status === 401,
        'dashboard data is fast': (r) => r.timings.duration < 500,
    });

    sleep(3);
}

// Journey 4: User preferences
function preferencesJourney() {
    const headers = {
        'Authorization': 'Bearer mock-jwt-token',
        'Content-Type': 'application/json',
    };

    // Get current preferences
    const getPrefsResponse = http.get(`${config.apiUrl}/preferences`, { headers });
    apiResponseTime.add(getPrefsResponse.timings.duration);

    check(getPrefsResponse, {
        'preferences API responds': (r) => r.status === 200 || r.status === 401,
        'preferences API is fast': (r) => r.timings.duration < 300,
    });

    sleep(1);

    // Update preferences
    const updatePayload = JSON.stringify({
        theme: Math.random() > 0.5 ? 'dark' : 'light',
        language: Math.random() > 0.5 ? 'en' : 'es',
    });

    const updateResponse = http.post(`${config.apiUrl}/preferences`, updatePayload, { headers });
    apiResponseTime.add(updateResponse.timings.duration);

    check(updateResponse, {
        'preferences update responds': (r) => r.status === 200 || r.status === 401,
        'preferences update is fast': (r) => r.timings.duration < 400,
    });

    sleep(2);
}

// Journey 5: Static resources stress test
function staticResourcesJourney() {
    const staticResources = [
        '/assets/index.css',
        '/assets/index.js',
        '/assets/logo.svg',
        '/favicon.ico',
    ];

    staticResources.forEach((resource, index) => {
        const response = http.get(`${config.baseUrl}${resource}`);
        check(response, {
            [`static resource ${index + 1} loads`]: (r) => r.status === 200 || r.status === 404,
            [`static resource ${index + 1} is fast`]: (r) => r.timings.duration < 500,
        });

        errorRate.add(response.status >= 500); // Only 5xx are real errors
    });

    sleep(1);
}

// Setup and teardown
export function setup() {
    console.log('🚀 Starting comprehensive load testing...');
    console.log(`Frontend URL: ${config.baseUrl}`);
    console.log(`API URL: ${config.apiUrl}`);
    console.log(`Simulated users: ${config.userCount}`);

    // Health check
    const healthResponse = http.get(`${config.baseUrl}/`);
    if (healthResponse.status !== 200) {
        console.warn('⚠️  Warning: Application may not be running');
    }

    return { startTime: Date.now() };
}

export function teardown(data) {
    const duration = Date.now() - data.startTime;
    console.log('✅ Load testing completed');
    console.log(`Total duration: ${Math.round(duration / 1000)}s`);
    console.log('📊 Check the metrics for detailed performance analysis');
}
