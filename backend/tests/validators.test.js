// Unit tests for the validation layer. No database or network needed.
// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidObjectId,
  isValidDateString,
  escapeRegex,
  validateApplicationInput,
} from '../src/utils/validators.js';

const valid = {
  companyName: ' Frigga Cloud Labs ',
  jobRole: 'Software Developer Intern',
  location: 'Hyderabad',
  applicationDate: '2026-12-01',
  deadline: '2026-12-20',
  status: 'Applied',
  notes: 'Referred by senior',
};

test('ObjectId: accepts 24 hex chars, rejects everything else', () => {
  assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
  assert.equal(isValidObjectId('123'), false);
  assert.equal(isValidObjectId('zzzzzzzzzzzzzzzzzzzzzzzz'), false);
  assert.equal(isValidObjectId(undefined), false);
  assert.equal(isValidObjectId({ $ne: null }), false);
});

test('dates: only real YYYY-MM-DD calendar dates pass', () => {
  assert.equal(isValidDateString('2026-12-18'), true);
  assert.equal(isValidDateString('2028-02-29'), true); // leap year
  assert.equal(isValidDateString('2026-02-31'), false);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(isValidDateString('18-12-2026'), false);
  assert.equal(isValidDateString(''), false);
  assert.equal(isValidDateString(20261218), false);
});

test('valid payload passes, trims text and converts dates', () => {
  const { errors, data } = validateApplicationInput(valid);
  assert.deepEqual(errors, {});
  assert.equal(data.companyName, 'Frigga Cloud Labs');
  assert.ok(data.applicationDate instanceof Date);
  assert.equal(data.deadline.toISOString().slice(0, 10), '2026-12-20');
});

test('optional fields: deadline null and status defaults to Applied', () => {
  const { errors, data } = validateApplicationInput({ ...valid, deadline: '', status: undefined });
  assert.deepEqual(errors, {});
  assert.equal(data.deadline, null);
  assert.equal(data.status, 'Applied');
});

test('required fields are reported with clear messages', () => {
  const { errors, data } = validateApplicationInput({});
  assert.equal(data, null);
  assert.equal(errors.companyName, 'Company name is required');
  assert.equal(errors.jobRole, 'Job role is required');
  assert.equal(errors.location, 'Location is required');
  assert.equal(errors.applicationDate, 'Application date is required');
});

test('whitespace-only required fields are rejected', () => {
  const { errors } = validateApplicationInput({ ...valid, companyName: '   ' });
  assert.equal(errors.companyName, 'Company name is required');
});

test('invalid dates and deadline-before-application are rejected', () => {
  assert.ok(validateApplicationInput({ ...valid, applicationDate: '2026-02-31' }).errors.applicationDate);
  assert.ok(validateApplicationInput({ ...valid, deadline: 'tomorrow' }).errors.deadline);
  const before = validateApplicationInput({ ...valid, deadline: '2026-11-01' });
  assert.equal(before.errors.deadline, 'Deadline cannot be before the application date');
});

test('invalid status and over-long fields are rejected', () => {
  assert.ok(validateApplicationInput({ ...valid, status: 'Pending' }).errors.status);
  assert.ok(validateApplicationInput({ ...valid, companyName: 'x'.repeat(101) }).errors.companyName);
  assert.ok(validateApplicationInput({ ...valid, notes: 'x'.repeat(1001) }).errors.notes);
});

test('non-object bodies are rejected', () => {
  for (const body of [null, undefined, 'text', 42, []]) {
    assert.ok(validateApplicationInput(body).errors.body, `body ${JSON.stringify(body)}`);
  }
});

test('escapeRegex neutralises regex metacharacters', () => {
  const rx = new RegExp(escapeRegex('C++ (dev)'), 'i');
  assert.ok(rx.test('Senior c++ (Dev) role'));
  assert.equal(new RegExp(escapeRegex('.*')).test('abc'), false);
});
