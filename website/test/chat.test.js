import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchIntent } from '../src/js/chat.js';

test('licensing questions in English and Malay find the licensing answer', () => {
  assert.equal(matchIntent('How do I open a Coffeur kiosk?'), 'licensing');
  assert.equal(matchIntent('Boleh saya mohon lesen Coffeur?'), 'licensing');
});

test('product, trade and outlet questions route correctly', () => {
  assert.equal(matchIntent('Where can I buy Healthy Mix?'), 'premix');
  assert.equal(matchIntent('Do you export to Singapore? What is the MOQ?'), 'trade');
  assert.equal(matchIntent('Is there an outlet in Shah Alam'), 'outlets');
  assert.equal(matchIntent('what time do you close'), 'hours');
});

test('short words only match whole words', () => {
  assert.equal(matchIntent('I want to apply for a job'), 'careers');
  assert.notEqual(matchIntent('happy'), 'app');
});

test('asking for a person starts the lead flow, and unknown questions fall back', () => {
  assert.equal(matchIntent('Can someone call me back?'), 'human');
  assert.equal(matchIntent('What is the weather on Mars'), 'fallback');
});
