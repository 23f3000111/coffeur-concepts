import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, interestFromQuery, buildPayload, submit, makeRef, MAX_CV_BYTES } from '../src/js/form-rules.js';

const goodEnquiry = {
  interest: 'licensing',
  name: 'Aisyah Rahman',
  phone: '012-345 6789',
  email: 'aisyah@example.com',
  state: 'Selangor',
  budget: 'Not sure yet',
  experience: 'F&B or café operator',
  premises: 'Not yet, I would like Coffeur’s advice',
  consent: 'yes',
  started: String(Date.now() - 60_000)
};

test('a complete licensing enquiry is valid', () => {
  assert.deepEqual(validate('enquiry', goodEnquiry), { ok: true, errors: {} });
});

test('missing required enquiry fields produce one message per field', () => {
  const { ok, errors } = validate('enquiry', { interest: 'licensing', started: goodEnquiry.started });
  assert.equal(ok, false);
  assert.deepEqual(Object.keys(errors).sort(), ['budget', 'consent', 'email', 'experience', 'name', 'phone', 'premises', 'state']);
  assert.equal(errors.consent, 'Tick the box to agree before sending.');
});

test('bad email and phone are rejected with a fix-it message', () => {
  const { errors } = validate('enquiry', { ...goodEnquiry, email: 'aisyah@example', phone: '12' });
  assert.equal(errors.email, 'Enter an email address like name@example.com.');
  assert.equal(errors.phone, 'Enter a phone number we can call, such as 012-345 6789.');
});

test('international phone numbers with a country code are accepted', () => {
  assert.equal(validate('enquiry', { ...goodEnquiry, phone: '+65 9123 4567' }).ok, true);
});

test('budget and premises are not required for wholesale or export', () => {
  const data = { ...goodEnquiry, interest: 'export', budget: '', premises: '' };
  assert.deepEqual(validate('enquiry', data), { ok: true, errors: {} });
});

test('investors give a budget but not premises', () => {
  const { errors } = validate('enquiry', { ...goodEnquiry, interest: 'investor', budget: '', premises: '' });
  assert.deepEqual(Object.keys(errors), ['budget']);
});

test('an unknown interest type is rejected', () => {
  assert.equal(validate('enquiry', { ...goodEnquiry, interest: 'franchise-ish' }).errors.interest, 'Choose what you would like to discuss.');
});

test('a filled honeypot or a too-fast submit is flagged as spam', () => {
  assert.equal(validate('enquiry', { ...goodEnquiry, website: 'http://spam' }).spam, true);
  assert.equal(validate('enquiry', { ...goodEnquiry, started: String(Date.now() - 500) }).spam, true);
});

const goodApplication = {
  name: 'Hafiz Ismail',
  phone: '0198765432',
  email: 'hafiz@example.com',
  position: 'Barista',
  location: 'Shah Alam, Selangor',
  consent: 'yes',
  started: String(Date.now() - 60_000)
};
const cv = (name, size, type = 'application/pdf') => ({ name, size, type });

test('a careers application needs a CV', () => {
  assert.equal(validate('careers', goodApplication).errors.cv, 'Attach your CV.');
  assert.equal(validate('careers', goodApplication, { cv: cv('cv.pdf', 200_000) }).ok, true);
});

test('a CV over 5 MB is rejected before upload', () => {
  assert.equal(MAX_CV_BYTES, 5 * 1024 * 1024);
  const { errors } = validate('careers', goodApplication, { cv: cv('cv.pdf', 6 * 1024 * 1024) });
  assert.equal(errors.cv, 'Your CV must be 5 MB or smaller.');
});

test('a CV that is not PDF or Word is rejected', () => {
  const { errors } = validate('careers', goodApplication, { cv: cv('cv.exe', 1000, 'application/x-msdownload') });
  assert.equal(errors.cv, 'Your CV must be a PDF or Word document.');
  assert.equal(validate('careers', goodApplication, { cv: cv('CV Final.DOCX', 1000, '') }).ok, true);
});

test('the contact form needs a topic and a message', () => {
  const { errors } = validate('contact', { name: 'A Person', email: 'a@b.co', consent: 'yes', started: goodEnquiry.started });
  assert.deepEqual(Object.keys(errors).sort(), ['message', 'topic']);
});

test('deep links preselect the interest type', () => {
  assert.equal(interestFromQuery('?type=export'), 'export');
  assert.equal(interestFromQuery('?type=wholesale&x=1'), 'wholesale');
  assert.equal(interestFromQuery('?type=distribution'), 'wholesale');
  assert.equal(interestFromQuery('?type=franchise'), 'licensing');
  assert.equal(interestFromQuery('?type=<script>'), null);
  assert.equal(interestFromQuery(''), null);
});

test('payload carries the form name, reference, fields and page, without guard fields', () => {
  const p = buildPayload('enquiry', { ...goodEnquiry, website: '' }, { ref: 'CF-TEST', page: '/business-opportunities/' });
  assert.equal(p.form, 'enquiry');
  assert.equal(p.ref, 'CF-TEST');
  assert.equal(p.page, '/business-opportunities/');
  assert.equal(p.fields.email, 'aisyah@example.com');
  assert.equal('website' in p.fields, false);
  assert.equal('started' in p.fields, false);
  assert.equal(p.fields.interestLabel, 'Licensing');
});

test('references look like CF-YYMMDD-XXXX', () => {
  assert.match(makeRef(new Date('2026-12-07T10:00:00Z')), /^CF-261207-[A-Z0-9]{4}$/);
});

test('with no endpoint configured, submit runs in demo mode and never loses the visitor’s message', async () => {
  const res = await submit({ form: 'enquiry', ref: 'CF-1' }, '');
  assert.deepEqual(res, { ok: true, demo: true, ref: 'CF-1' });
});

test('submit posts JSON as text/plain to the endpoint and reads the reply', async () => {
  let seen;
  const fakeFetch = async (url, opts) => {
    seen = { url, opts };
    return { ok: true, json: async () => ({ ok: true, ref: 'CF-2' }) };
  };
  const res = await submit({ form: 'contact', ref: 'CF-2' }, 'https://script.google.com/macros/s/abc/exec', fakeFetch);
  assert.deepEqual(res, { ok: true, demo: false, ref: 'CF-2' });
  assert.equal(seen.opts.method, 'POST');
  assert.equal(seen.opts.headers['Content-Type'], 'text/plain;charset=utf-8');
  assert.equal(JSON.parse(seen.opts.body).form, 'contact');
});

test('submit reports a network failure instead of throwing', async () => {
  const res = await submit({ form: 'contact', ref: 'CF-3' }, 'https://x.test', async () => {
    throw new TypeError('Failed to fetch');
  });
  assert.equal(res.ok, false);
  assert.match(res.error, /couldn’t reach our server/);
});
