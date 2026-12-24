/**
 * Coffeur website lead handler (Google Apps Script web app).
 *
 * Receives JSON from the website forms (business enquiry, careers, contact, chat), then:
 *   1. checks it again on the server,
 *   2. appends one row to the matching tab of the Coffeur leads Google Sheet,
 *   3. saves a CV to a private Google Drive folder (careers only),
 *   4. emails the right team, and
 *   5. emails the visitor a confirmation with their reference number.
 *
 * First use: run setup() once from the editor, then deploy as a web app (see backend/README.md).
 */

/** Who receives the emails. To change an address, edit it here and run setup() again. */
const INBOXES = {
  BUSINESS_EMAIL: 'info@coffeur.com', // licensing, investor and trade enquiries, and chat leads
  HR_EMAIL: 'info@coffeur.com', // job applications
  GENERAL_EMAIL: 'info@coffeur.com' // contact-form messages
};

const FORMS = {
  enquiry: {
    tab: 'Business enquiries',
    team: 'BUSINESS_EMAIL',
    columns: ['ref', 'submittedAt', 'interestLabel', 'name', 'phone', 'email', 'state', 'city', 'budget', 'experience', 'premises', 'premisesDetail', 'remarks', 'marketing', 'page'],
    required: ['name', 'phone', 'email', 'state', 'experience', 'consent', 'interest'],
    subject: (f) => `New ${f.interestLabel || 'business'} enquiry: ${f.name} (${f.state})`
  },
  careers: {
    tab: 'Job applications',
    team: 'HR_EMAIL',
    columns: ['ref', 'submittedAt', 'position', 'name', 'phone', 'email', 'location', 'cvLink', 'remarks', 'page'],
    required: ['name', 'phone', 'email', 'position', 'location', 'consent'],
    subject: (f) => `New job application: ${f.position} (${f.name})`
  },
  contact: {
    tab: 'Messages',
    team: 'GENERAL_EMAIL',
    columns: ['ref', 'submittedAt', 'topic', 'name', 'email', 'phone', 'message', 'marketing', 'page'],
    required: ['name', 'email', 'topic', 'message', 'consent'],
    subject: (f) => `Website message: ${f.topic} (${f.name})`
  },
  chat: {
    tab: 'Chat leads',
    team: 'BUSINESS_EMAIL',
    columns: ['ref', 'submittedAt', 'topic', 'name', 'contact', 'page'],
    required: ['name', 'contact', 'topic', 'consent'],
    subject: (f) => `Chat lead: ${f.topic} (${f.name})`
  }
};

const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_TYPES = /\.(pdf|docx?)$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_FIELD = 2000;

/**
 * Creates the leads sheet and the private CV folder in this Google account, saves the settings (Script properties) and
 * emails every inbox above to prove that mail arrives. Safe to run again: it keeps the sheet and folder it made.
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHEET_ID')) props.setProperty('SHEET_ID', SpreadsheetApp.create('Coffeur website leads').getId());
  if (!props.getProperty('CV_FOLDER_ID')) props.setProperty('CV_FOLDER_ID', DriveApp.createFolder('Coffeur job applications (CVs)').getId());
  props.setProperties(INBOXES);

  const sheetId = props.getProperty('SHEET_ID');
  Object.keys(FORMS).forEach((k) => tab(sheetId, FORMS[k]));
  const sheetUrl = SpreadsheetApp.openById(sheetId).getUrl();
  const folderUrl = DriveApp.getFolderById(props.getProperty('CV_FOLDER_ID')).getUrl();
  const to = Object.keys(INBOXES).map((k) => INBOXES[k]).filter((v, i, all) => all.indexOf(v) === i).join(',');
  MailApp.sendEmail({
    to,
    subject: 'Coffeur website forms: test email',
    htmlBody: `<p>Emails from the website forms will arrive in this inbox.</p><p><a href="${sheetUrl}">Leads sheet</a><br><a href="${folderUrl}">CV folder</a></p>`
  });
  console.log(`Done. Test email sent to ${to}. Leads sheet: ${sheetUrl}`);
}

function doGet() {
  return json({ ok: true, service: 'coffeur-leads' });
}

function doPost(e) {
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: 'We could not read your submission. Please try again.' });
  }
  const spec = FORMS[payload.form];
  if (!spec) return json({ ok: false, error: 'Unknown form.' });

  const f = clean(payload.fields || {});
  f.ref = String(payload.ref || '').replace(/[^A-Z0-9-]/g, '').slice(0, 24) || makeRef();
  f.submittedAt = new Date();
  f.page = String(payload.page || '').slice(0, 200);

  // Server-side checks (the browser checks first; this stops tampered requests).
  const missing = spec.required.filter((k) => !f[k]);
  if (missing.length) return json({ ok: false, error: 'Some required details are missing. Please check the form and try again.' });
  if (f.email && !EMAIL.test(f.email)) return json({ ok: false, error: 'Please enter a valid email address.' });
  if (f.consent !== 'yes') return json({ ok: false, error: 'Please agree to the privacy notice before sending.' });
  if (tooMany(f.email || f.contact || f.phone)) return json({ ok: false, error: 'We have received several submissions from you. Please email info@coffeur.com instead.' });

  const props = PropertiesService.getScriptProperties();
  if (payload.form === 'careers') {
    const file = payload.file;
    if (!file || !file.base64) return json({ ok: false, error: 'Please attach your CV.' });
    const bytes = Utilities.base64Decode(file.base64);
    if (bytes.length > MAX_CV_BYTES) return json({ ok: false, error: 'Your CV must be 5 MB or smaller.' });
    if (!CV_TYPES.test(file.name || '')) return json({ ok: false, error: 'Your CV must be a PDF or Word document.' });
    const folder = DriveApp.getFolderById(props.getProperty('CV_FOLDER_ID'));
    const safeName = `${f.ref} ${f.name} ${String(file.name).replace(/[^\w.\- ]/g, '')}`.slice(0, 120);
    const blob = Utilities.newBlob(bytes, file.type || 'application/octet-stream', safeName);
    f.cvLink = folder.createFile(blob).getUrl(); // the folder stays private; only HR has access
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = tab(props.getProperty('SHEET_ID'), spec);
    sheet.appendRow(spec.columns.map((c) => cell(f[c])));
  } finally {
    lock.releaseLock();
  }

  notifyTeam(props.getProperty(spec.team), spec, f);
  if (f.email) confirmVisitor(payload.form, f);
  return json({ ok: true, ref: f.ref });
}

/* ---------- helpers ---------- */

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean(fields) {
  const out = {};
  Object.keys(fields).forEach((k) => {
    if (!/^[a-zA-Z]{1,30}$/.test(k)) return;
    out[k] = String(fields[k] == null ? '' : fields[k]).trim().slice(0, MAX_FIELD);
  });
  return out;
}

/** Stop spreadsheet formulas sneaking in from form text. */
function cell(v) {
  if (v instanceof Date) return v;
  const s = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

function tab(sheetId, spec) {
  const book = SpreadsheetApp.openById(sheetId);
  let sheet = book.getSheetByName(spec.tab);
  if (!sheet) {
    sheet = book.insertSheet(spec.tab);
    sheet.appendRow(spec.columns);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, spec.columns.length).setFontWeight('bold');
  }
  return sheet;
}

function tooMany(key) {
  if (!key) return false;
  const cache = CacheService.getScriptCache();
  const id = 'n_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key.toLowerCase()));
  const n = Number(cache.get(id) || 0) + 1;
  cache.put(id, String(n), 3600);
  return n > 5;
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function notifyTeam(to, spec, f) {
  if (!to) return;
  const rows = spec.columns
    .filter((c) => f[c])
    .map((c) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(c)}</td><td style="padding:4px 0">${esc(f[c])}</td></tr>`)
    .join('');
  MailApp.sendEmail({
    to,
    subject: spec.subject(f),
    replyTo: f.email || undefined,
    htmlBody: `<p>A new submission arrived from www.coffeur.com.</p><table>${rows}</table><p>It is also saved in the leads sheet, tab "${esc(spec.tab)}".</p>`
  });
}

function confirmVisitor(form, f) {
  const lines = {
    enquiry: 'Thank you for your interest in growing with Coffeur. Our business development team will review your enquiry and contact you soon.',
    careers: 'Thank you for applying to Coffeur. Our HR team reviews every application and will contact you if you are shortlisted.',
    contact: 'Thank you for your message. We will reply as soon as we can.',
    chat: 'Thank you for reaching out through our website. Our team will contact you soon.'
  };
  MailApp.sendEmail({
    to: f.email,
    subject: `We received your message (reference ${f.ref})`,
    name: 'Coffeur',
    htmlBody: `<p>Hi ${esc(f.name)},</p><p>${lines[form]}</p><p>Your reference number is <strong>${esc(f.ref)}</strong>.</p><p>Coffeur Sdn Bhd<br>info@coffeur.com · +60 10-837 2409<br>Till The Last Sip</p>`
  });
}

function makeRef() {
  const d = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyMMdd');
  return `CF-${d}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}
