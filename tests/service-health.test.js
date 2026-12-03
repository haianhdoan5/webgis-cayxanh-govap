import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPublicLayer } from '../scripts/check-services.mjs';

const url = 'https://example.test/server/rest/services/Trees/FeatureServer';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });

test('public diagnostics distinguish token-required JSON from HTTP success', async () => {
  const report = await inspectPublicLayer(url, 0, async () => reply({ error: { code: 499 } }));
  assert.equal(report.anonymousReadPassed, false);
  assert.deepEqual(
    report.checks.map((c) => c.status),
    ['BLOCKED_AUTH', 'BLOCKED_AUTH'],
  );
});

test('public diagnostics make only anonymous metadata/count requests and accept empty data', async () => {
  const calls = [];
  const report = await inspectPublicLayer(url, 7, async (endpoint, options) => {
    calls.push(endpoint);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.method, undefined);
    assert.equal(options.redirect, 'error');
    return reply(
      endpoint.includes('/query?')
        ? { count: 0 }
        : { objectIdField: 'OBJECTID', fields: [], capabilities: 'Query' },
    );
  });
  assert.equal(report.anonymousReadPassed, true);
  assert.equal(report.checks[1].count, 0);
  assert.equal(report.checks[0].editingAdvertised, false);
  assert.ok(calls.every((c) => c.startsWith(url + '/7')));
  assert.equal(calls.length, 2);
});

test('public diagnostics flag advertised editing without trying a write', async () => {
  const report = await inspectPublicLayer(url, 0, async (endpoint) =>
    reply(
      endpoint.includes('/query?')
        ? { count: 3 }
        : { objectIdField: 'OID', fields: [], capabilities: 'Query,Create,Update,Delete' },
    ),
  );
  assert.equal(report.checks[0].editingAdvertised, true);
});

test('public diagnostics reject malformed JSON payloads and HTTP failures', async () => {
  const invalid = await inspectPublicLayer(url, 0, async () => reply({}));
  assert.equal(invalid.anonymousReadPassed, false);
  assert.ok(invalid.checks.every((c) => c.status === 'INVALID_RESPONSE'));
  const failure = await inspectPublicLayer(url, 0, async () => reply({ count: 3 }, 503));
  assert.ok(failure.checks.every((c) => c.status === 'FAIL'));
});

test('public diagnostics report network failure without echoing potentially sensitive errors', async () => {
  const report = await inspectPublicLayer(url, 0, async () => {
    throw new Error('secret');
  });
  assert.equal(report.anonymousReadPassed, false);
  assert.ok(report.checks.every((c) => c.status === 'NETWORK_OR_RESPONSE_ERROR'));
  assert.ok(!JSON.stringify(report).includes('secret'));
});

test('public diagnostics reject credential-bearing URLs and invalid layer IDs before fetching', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
  };
  for (const bad of [
    url + '?token=secret',
    url + '#secret',
    url.replace('https://', 'https://user:pass@'),
    url + '/0',
  ])
    await assert.rejects(inspectPublicLayer(bad, 0, fetchImpl));
  for (const id of [-1, NaN, 0.5]) await assert.rejects(inspectPublicLayer(url, id, fetchImpl));
  assert.equal(calls, 0);
});
