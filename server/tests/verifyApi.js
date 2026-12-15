const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const app = require('../src/app');
const seedDatabase = require('../database/seed');
const ApiKey = require('../src/models/ApiKey');
const RegistrationOrder = require('../src/models/RegistrationOrder');

async function req(baseUrl, path, { method = 'GET', headers = {}, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  return { status: res.status, data };
}

async function run() {
  let memServer = null;
  try {
    try {
      await connectDB('mongodb://127.0.0.1:27017/attock_run_club_test');
    } catch (_) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memServer = await MongoMemoryServer.create();
      await connectDB(memServer.getUri());
    }

    const seedSummary = await seedDatabase();
    console.log('[TEST] Seeded:', seedSummary);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api`;

    const assert = (cond, msg) => {
      if (!cond) throw new Error(`Assertion failed: ${msg}`);
    };

    // 1. Health & Public Weather (200)
    const health = await req(baseUrl, '/health');
    assert(health.status === 200, `Expected 200 health, got ${health.status}`);

    const weather = await req(baseUrl, '/public/weather');
    assert(weather.status === 200 && weather.data.location, 'Weather endpoint failed');

    // 2. Login Runner & Admin (200)
    const runnerLogin = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'runner@attockrunclub.pk', password: 'Runner@123' },
    });
    assert(runnerLogin.status === 200 && runnerLogin.data.token, 'Runner login failed');
    const runnerToken = runnerLogin.data.token;

    const adminLogin = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'admin@attockrunclub.pk', password: 'Admin@123' },
    });
    assert(adminLogin.status === 200 && adminLogin.data.token, 'Admin login failed');
    const adminToken = adminLogin.data.token;

    // 3. Events & 404
    const events = await req(baseUrl, '/events');
    assert(events.status === 200 && events.data.events.length >= 4, 'Events list failed');
    const past2026 = events.data.events.find((e) => e.slug === 'attock-marathon-2026');
    const flagship2027 = events.data.events.find((e) => e.slug === 'attock-marathon-2027');

    const notFound = await req(baseUrl, '/events/non-existent-race');
    assert(notFound.status === 404, `Expected 404, got ${notFound.status}`);

    // 4. Week 7 checkApiKeyAccess (401, 200 + row cap, 429)
    const noKey = await req(baseUrl, `/results/${past2026._id}`);
    assert(noKey.status === 401, `Expected 401 without x-api-key, got ${noKey.status}`);

    const withKey = await req(baseUrl, `/results/${past2026._id}?limit=500`, {
      headers: { 'x-api-key': 'arc-runner-key-123' },
    });
    assert(
      withKey.status === 200 && withKey.data.limitApplied === 20,
      `Expected 200 with maxRows cap 20, got ${withKey.status} / ${withKey.data?.limitApplied}`
    );

    // Exhaust credits -> 429
    await ApiKey.findOneAndUpdate(
      { keyValue: 'arc-runner-key-123' },
      { creditsUsed: 100 }
    );
    const exhausted = await req(baseUrl, `/results/${past2026._id}`, {
      headers: { 'x-api-key': 'arc-runner-key-123' },
    });
    assert(exhausted.status === 429, `Expected 429 on exhausted key, got ${exhausted.status}`);

    // 5. Week 6 Validation (400) & Order Creation (201) + Ownership (403)
    const badOrder = await req(baseUrl, '/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${runnerToken}` },
      body: {
        eventId: flagship2027._id,
        disclaimerAccepted: true,
        tickets: [
          {
            category: '10 Km',
            runnerName: 'Test Runner',
            fatherName: 'Father',
            email: 'test@attock.pk',
            phonePK: '12345',
            cnic: 'invalid-cnic',
            age: 24,
            gender: 'Male',
            emergencyContact: '03001112233',
          },
        ],
      },
    });
    assert(badOrder.status === 400, `Expected 400 on invalid PK phone/CNIC, got ${badOrder.status}`);

    const goodOrder = await req(baseUrl, '/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${runnerToken}` },
      body: {
        eventId: flagship2027._id,
        disclaimerAccepted: true,
        accessCode: 'PHOTO40',
        tickets: [
          {
            category: '10 Km',
            runnerName: 'Test Runner',
            fatherName: 'Father Name',
            email: 'test@attock.pk',
            phonePK: '03001234567',
            cnic: '37101-1234567-1',
            age: 24,
            gender: 'Male',
            emergencyContact: '03007654321',
          },
        ],
      },
    });
    assert(goodOrder.status === 201 && goodOrder.data.order.tickets[0].bibNumber.startsWith('ARC-'), 'Order creation failed');

    // Admin creates an order, runner tries to read it -> 403
    const adminOrder = await RegistrationOrder.create({
      userId: adminLogin.data.user._id,
      eventId: flagship2027._id,
      tickets: goodOrder.data.order.tickets,
      totalPKR: 2000,
      disclaimerAcceptedAt: new Date(),
    });
    const forbidden = await req(baseUrl, `/orders/${adminOrder._id}`, {
      headers: { Authorization: `Bearer ${runnerToken}` },
    });
    assert(forbidden.status === 403, `Expected 403 IDOR guard, got ${forbidden.status}`);

    const adminForbidden = await req(baseUrl, '/admin/overview', {
      headers: { Authorization: `Bearer ${runnerToken}` },
    });
    assert(adminForbidden.status === 403, `Expected 403 on runner->admin, got ${adminForbidden.status}`);

    const adminOverview = await req(baseUrl, '/admin/overview', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminOverview.status === 200 && adminOverview.data.charts, 'Admin overview failed');

    console.log('[TEST] ALL BACKEND ASSERTIONS PASSED (200/201/400/401/403/404/429)!');
    server.close();
  } finally {
    await mongoose.disconnect();
    if (memServer) await memServer.stop();
  }
}

run().catch((err) => {
  console.error('[TEST] FAILED:', err);
  process.exit(1);
});
