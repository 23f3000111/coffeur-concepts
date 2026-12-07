/**
 * Form options, validation and submission. Pure functions (no DOM) so they run in the browser,
 * at build time (options for the markup) and under node:test.
 */
export const STATES = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Kuala Lumpur',
  'Labuan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Perak',
  'Perlis',
  'Pulau Pinang',
  'Putrajaya',
  'Sabah',
  'Sarawak',
  'Selangor',
  'Terengganu',
  'Outside Malaysia'
];
export const BUDGETS = ['Below RM 100,000', 'RM 100,000 to RM 200,000', 'RM 200,000 to RM 500,000', 'Above RM 500,000', 'Not sure yet'];
export const EXPERIENCE = [
  'No business experience yet',
  'Small business owner',
  'F&B or café operator',
  'Multi-outlet or franchise operator',
  'Distribution, trading or retail'
];
export const PREMISES = ['Yes, I have a premises in mind', 'Not yet, I would like Coffeur’s advice', 'Not applicable'];
export const TOPICS = ['General question', 'Feedback about an outlet', 'Media & collaborations', 'Healthy Mix order help', 'Something else'];

export const INTERESTS = {
  licensing: 'Licensing',
  investor: 'Investor',
  wholesale: 'Wholesale / distribution',
  export: 'Import / export'
};
const ALIASES = { distribution: 'wholesale', franchise: 'licensing', license: 'licensing', invest: 'investor', import: 'export' };

export const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_EXT = /\.(pdf|docx?)$/i;
const MIN_FILL_MS = 3000;

const MSG = {
  name: 'Enter your full name.',
  phone: 'Enter a phone number we can call, such as 012-345 6789.',
  email: 'Enter an email address like name@example.com.',
  state: 'Choose your preferred state or location.',
  budget: 'Choose an investment budget.',
  experience: 'Choose your business experience.',
  premises: 'Choose an option for premises.',
  consent: 'Tick the box to agree before sending.',
  interest: 'Choose what you would like to discuss.',
  position: 'Choose the position you are applying for.',
  location: 'Enter your current location.',
  cvMissing: 'Attach your CV.',
  cvType: 'Your CV must be a PDF or Word document.',
  cvSize: 'Your CV must be 5 MB or smaller.',
  topic: 'Choose a topic.',
  message: 'Write your message.'
};

const filled = (v) => typeof v === 'string' && v.trim().length > 0;
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
const isPhone = (v) => /^\+?\d{8,15}$/.test(String(v).replace(/[\s\-().]/g, ''));

function common(data, errors) {
  if (!filled(data.name) || data.name.trim().length < 2) errors.name = MSG.name;
  if (!filled(data.email) || !isEmail(data.email)) errors.email = MSG.email;
  if (data.consent !== 'yes') errors.consent = MSG.consent;
}

const RULES = {
  enquiry(data, files, errors) {
    if (!INTERESTS[data.interest]) errors.interest = MSG.interest;
    common(data, errors);
    if (!filled(data.phone) || !isPhone(data.phone)) errors.phone = MSG.phone;
    if (!filled(data.state)) errors.state = MSG.state;
    if (!filled(data.experience)) errors.experience = MSG.experience;
    if ((data.interest === 'licensing' || data.interest === 'investor') && !filled(data.budget)) errors.budget = MSG.budget;
    if (data.interest === 'licensing' && !filled(data.premises)) errors.premises = MSG.premises;
  },
  careers(data, files, errors) {
    common(data, errors);
    if (!filled(data.phone) || !isPhone(data.phone)) errors.phone = MSG.phone;
    if (!filled(data.position)) errors.position = MSG.position;
    if (!filled(data.location)) errors.location = MSG.location;
    const cv = files?.cv;
    if (!cv) errors.cv = MSG.cvMissing;
    else if (!CV_EXT.test(cv.name)) errors.cv = MSG.cvType;
    else if (cv.size > MAX_CV_BYTES) errors.cv = MSG.cvSize;
  },
  contact(data, files, errors) {
    common(data, errors);
    if (filled(data.phone) && !isPhone(data.phone)) errors.phone = MSG.phone;
    if (!filled(data.topic)) errors.topic = MSG.topic;
    if (!filled(data.message)) errors.message = MSG.message;
  }
};

/**
 * @returns {{ok: boolean, errors: Record<string,string>, spam?: true}}
 * Field order in `errors` follows the form, so the first key is where focus should go.
 */
export function validate(form, data, files = {}) {
  if (filled(data.website) || Date.now() - Number(data.started || 0) < MIN_FILL_MS) {
    return { ok: false, errors: {}, spam: true };
  }
  const errors = {};
  RULES[form](data, files, errors);
  return { ok: Object.keys(errors).length === 0, errors };
}

/** `?type=export` → 'export'. Unknown or unsafe values → null. */
export function interestFromQuery(search) {
  const type = new URLSearchParams(search).get('type');
  if (!type || !/^[a-z-]{2,20}$/.test(type)) return null;
  if (INTERESTS[type]) return type;
  return ALIASES[type] ?? null;
}

export function makeRef(date = new Date()) {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  return `CF-${ymd}-${rand}`;
}

const GUARD_FIELDS = new Set(['website', 'started']);

export function buildPayload(form, data, { ref, page, file } = {}) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) if (!GUARD_FIELDS.has(k)) fields[k] = typeof v === 'string' ? v.trim() : v;
  if (form === 'enquiry') fields.interestLabel = INTERESTS[fields.interest] ?? '';
  return { form, ref, page, submittedAt: new Date().toISOString(), fields, ...(file ? { file } : {}) };
}

export async function submit(payload, endpoint, fetchImpl = globalThis.fetch) {
  if (!endpoint) return { ok: true, demo: true, ref: payload.ref };
  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const body = res.ok ? await res.json() : null;
    if (!body?.ok) return { ok: false, error: body?.error || 'Our server could not save your details. Please try again, or email info@coffeur.com.' };
    return { ok: true, demo: false, ref: body.ref || payload.ref };
  } catch {
    return {
      ok: false,
      error: 'We couldn’t reach our server. Check your connection and try again, or email info@coffeur.com.'
    };
  }
}
