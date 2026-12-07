/** Binds the enquiry, careers and contact forms to the validation and submission rules. */
import { validate, interestFromQuery, buildPayload, submit, makeRef, INTERESTS } from './form-rules.js';
import { scrollToTarget } from './site.js';

function readForm(form) {
  const data = {};
  for (const [k, v] of new FormData(form)) if (!(v instanceof File)) data[k] = v;
  for (const box of form.querySelectorAll('input[type="checkbox"]')) if (!box.checked) data[box.name] = '';
  data.started = form.dataset.started;
  return data;
}

function showErrors(form, errors) {
  for (const wrap of form.querySelectorAll('[data-field]')) {
    const name = wrap.dataset.field;
    const msg = errors[name] || '';
    wrap.classList.toggle('has-error', Boolean(msg));
    const out = wrap.querySelector('.field-error');
    if (out) out.textContent = msg;
    for (const input of wrap.querySelectorAll('input, select, textarea')) {
      if (input.type === 'radio' || input.type === 'checkbox') continue;
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        const ids = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
        ids.add(out.id);
        input.setAttribute('aria-describedby', [...ids].join(' '));
      } else input.removeAttribute('aria-invalid');
    }
  }
  const first = Object.keys(errors)[0];
  if (first) {
    const target = form.querySelector(`[data-field="${first}"] input:not([type="hidden"]), [data-field="${first}"] select, [data-field="${first}"] textarea`);
    target?.focus({ preventScroll: true });
    scrollToTarget(form.querySelector(`[data-field="${first}"]`));
  }
}

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

function successPanel(form, { ref, demo }, kind) {
  const titles = {
    enquiry: 'Thank you. Your enquiry is with our business development team.',
    careers: 'Thank you. Your application is with our HR team.',
    contact: 'Thank you. Your message has been sent.',
  };
  const panel = document.createElement('div');
  panel.className = 'form-success';
  panel.setAttribute('role', 'status');
  panel.setAttribute('tabindex', '-1');
  const h = document.createElement('h3');
  h.className = 'h3';
  h.textContent = titles[kind];
  const p = document.createElement('p');
  p.className = 'muted';
  p.textContent = demo
    ? 'Please keep your reference number.'
    : kind === 'contact'
      ? 'We will reply by email soon. Please keep your reference number in case you need to follow up.'
      : 'We have sent a confirmation to your email. Please keep your reference number; we will be in touch soon.';
  const refEl = document.createElement('p');
  refEl.className = 'ref';
  refEl.textContent = `Reference ${ref}`;
  panel.append(h, refEl, p);
  if (demo) {
    const note = document.createElement('p');
    note.className = 'form-demo-note';
    note.textContent = 'Preview mode: this form is not connected to Coffeur’s Google Sheet yet, so nothing was sent.';
    panel.append(note);
  }
  form.replaceWith(panel);
  panel.focus({ preventScroll: true });
  scrollToTarget(panel);
}

function bindEnquiry(form) {
  const radios = form.querySelectorAll('input[name="interest"]');
  const fields = (name) => form.querySelector(`[data-field="${name}"]`);
  const sync = () => {
    const interest = form.querySelector('input[name="interest"]:checked')?.value;
    const needsBudget = interest === 'licensing' || interest === 'investor';
    const needsPremises = interest === 'licensing';
    fields('budget').hidden = !needsBudget;
    fields('premises').hidden = !needsPremises;
    const premises = form.querySelector('[name="premises"]').value;
    fields('premisesDetail').hidden = !needsPremises || !premises.startsWith('Yes');
    form.querySelector('[name="budget"]').required = needsBudget;
    form.querySelector('[name="premises"]').required = needsPremises;
  };
  const preselect = (search) => {
    const type = interestFromQuery(search);
    if (!type) return;
    const radio = form.querySelector(`input[name="interest"][value="${type}"]`);
    if (radio) radio.checked = true;
    sync();
  };
  radios.forEach((r) => r.addEventListener('change', sync));
  form.querySelector('[name="premises"]').addEventListener('change', sync);
  preselect(location.search);
  // In-page links such as "Enquire about investors" update the choice without a reload.
  document.addEventListener('coffeur:navigate', (e) => preselect(e.detail.url.search));
  sync();
}

function bindCareers(form) {
  const zone = form.querySelector('[data-dropzone]');
  const input = form.querySelector('input[type="file"]');
  const label = form.querySelector('[data-dropzone-text]');
  const show = () => {
    const f = input.files?.[0];
    label.textContent = f ? `${f.name} (${(f.size / 1048576).toFixed(1)} MB)` : 'Drop your CV here or choose a file';
  };
  input.addEventListener('change', show);
  ['dragenter', 'dragover'].forEach((t) => zone.addEventListener(t, () => zone.classList.add('is-over')));
  ['dragleave', 'drop'].forEach((t) => zone.addEventListener(t, () => zone.classList.remove('is-over')));
  // "Apply for barista" buttons preselect the position.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-apply]');
    if (!a) return;
    const select = form.querySelector('[name="position"]');
    select.value = a.dataset.apply;
  });
}

export function initForms() {
  for (const form of document.querySelectorAll('[data-form]')) {
    const kind = form.dataset.form;
    form.dataset.started = String(Date.now());
    if (kind === 'enquiry') bindEnquiry(form);
    if (kind === 'careers') bindCareers(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = form.querySelector('[data-form-status]');
      const button = form.querySelector('button[type="submit"]');
      const data = readForm(form);
      // Hidden conditional fields never block or travel.
      for (const wrap of form.querySelectorAll('[data-field][hidden]')) delete data[wrap.dataset.field];
      const cv = form.querySelector('input[type="file"]')?.files?.[0];
      const result = validate(kind, data, cv ? { cv } : {});
      if (result.spam) {
        successPanel(form, { ref: makeRef(), demo: false }, kind);
        return;
      }
      showErrors(form, result.errors);
      if (!result.ok) {
        status.dataset.tone = 'error';
        status.textContent = 'Please check the highlighted fields.';
        return;
      }
      status.dataset.tone = '';
      status.textContent = 'Sending…';
      button.classList.add('is-loading');
      button.disabled = true;
      const ref = makeRef();
      const file = cv ? { name: cv.name, type: cv.type || 'application/octet-stream', size: cv.size, base64: await fileToBase64(cv) } : undefined;
      const payload = buildPayload(kind, data, { ref, page: location.pathname, file });
      const res = await submit(payload, form.dataset.endpoint || '');
      button.classList.remove('is-loading');
      button.disabled = false;
      if (!res.ok) {
        status.dataset.tone = 'error';
        status.textContent = res.error;
        return;
      }
      window.gtag?.('event', 'generate_lead', { form: kind, interest: INTERESTS[data.interest] || undefined });
      successPanel(form, res, kind);
    });
  }
}
