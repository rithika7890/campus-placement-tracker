// End-to-end API checks against a RUNNING server connected to a real database.
// Usage: start the backend (npm run dev), then in another terminal: npm run test:api
// Optional: API_URL=http://localhost:5000/api npm run test:api
// Creates one record and deletes it again. Use a development database.
const BASE = process.env.API_URL || 'http://localhost:5000/api';
const results = [];

async function call(method, path, body, rawBody) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: rawBody ?? (body ? JSON.stringify(body) : undefined),
  });
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON body */ }
  return { status: res.status, json };
}

function check(name, condition, detail = '') {
  results.push({ name, pass: Boolean(condition) });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${condition ? '' : `  ${detail}`}`);
}

const payload = {
  companyName: 'Smoke Test Co',
  jobRole: 'QA Intern',
  location: 'Remote',
  applicationDate: '2026-12-01',
  deadline: '2026-12-15',
  status: 'Applied',
  notes: 'created by api-smoke.js',
};
const GHOST_ID = '507f1f77bcf86cd799439011'; // valid format, does not exist

async function run() {
  let r = await call('GET', '/health');
  check('GET /health returns 200 and database=connected', r.status === 200 && r.json?.database === 'connected', JSON.stringify(r));

  r = await call('POST', '/applications', payload);
  check('POST valid application -> 201', r.status === 201 && r.json?.data?._id, JSON.stringify(r));
  const id = r.json?.data?._id;

  r = await call('POST', '/applications', {});
  check('POST empty body -> 400 with field errors', r.status === 400 && r.json?.errors?.companyName, JSON.stringify(r));

  r = await call('POST', '/applications', { ...payload, applicationDate: '2026-02-31' });
  check('POST impossible date -> 400', r.status === 400 && r.json?.errors?.applicationDate);

  r = await call('POST', '/applications', { ...payload, deadline: '2026-11-01' });
  check('POST deadline before application date -> 400', r.status === 400 && r.json?.errors?.deadline);

  r = await call('POST', '/applications', { ...payload, status: 'Maybe' });
  check('POST invalid status -> 400', r.status === 400 && r.json?.errors?.status);

  r = await call('POST', '/applications', null, '{bad json');
  check('POST malformed JSON -> 400', r.status === 400 && /Malformed/.test(r.json?.message || ''));

  r = await call('GET', '/applications');
  check('GET list contains created record', r.status === 200 && r.json?.data?.some((a) => a._id === id));

  r = await call('GET', '/applications?search=smoke%20test');
  check('GET search by company (case-insensitive)', r.json?.data?.some((a) => a._id === id));

  r = await call('GET', '/applications?search=qa%20intern');
  check('GET search by job role', r.json?.data?.some((a) => a._id === id));

  r = await call('GET', '/applications?status=Selected&search=smoke');
  check('GET status filter excludes non-matching', r.status === 200 && !r.json?.data?.some((a) => a._id === id));

  r = await call('GET', '/applications?status=Bogus');
  check('GET invalid status filter -> 400', r.status === 400);

  r = await call('GET', '/applications?sort=oldest');
  check('GET sort=oldest -> 200', r.status === 200);

  r = await call('GET', '/applications/stats');
  check('GET stats has numeric totals', r.status === 200 && typeof r.json?.data?.total === 'number');

  r = await call('PUT', `/applications/${id}`, { ...payload, status: 'Interview', notes: 'updated' });
  check('PUT valid update -> 200 and persisted', r.status === 200 && r.json?.data?.status === 'Interview');

  r = await call('PUT', `/applications/${id}`, { ...payload, companyName: '' });
  check('PUT invalid body -> 400', r.status === 400);

  r = await call('PUT', '/applications/not-an-id', payload);
  check('PUT malformed id -> 400', r.status === 400 && /Invalid application id/.test(r.json?.message || ''));

  r = await call('PUT', `/applications/${GHOST_ID}`, payload);
  check('PUT unknown id -> 404', r.status === 404);

  r = await call('DELETE', '/applications/123');
  check('DELETE malformed id -> 400', r.status === 400);

  r = await call('DELETE', `/applications/${id}`);
  check('DELETE existing -> 200', r.status === 200);

  r = await call('DELETE', `/applications/${id}`);
  check('DELETE again -> 404', r.status === 404);

  r = await call('GET', '/nope');
  check('Unknown route -> 404 JSON', r.status === 404 && r.json?.success === false);
}

run()
  .catch((err) => {
    console.error(`Could not reach ${BASE}: ${err.message}\nIs the backend running?`);
    process.exit(2);
  })
  .then(() => {
    const failed = results.filter((x) => !x.pass).length;
    console.log(`\n${results.length - failed}/${results.length} checks passed`);
    process.exit(failed ? 1 : 0);
  });
