/** Enquiry, careers and contact forms (brief 09, 10, 14). Field names match src/js/form-rules.js. */
import { esc, icon, ph } from './helpers.js';
import { OPPORTUNITIES } from './blocks.js';
import { positionOptions } from '../content/careers.js';
import { STATES, BUDGETS, EXPERIENCE, PREMISES, TOPICS } from '../js/form-rules.js';
import { site } from '../content/site.js';

const endpoint = () => `data-endpoint="${esc(site.formEndpoint)}"`;

const field = ({ name, label, type = 'text', required = true, autocomplete, hint, attrs = '', span = false, optionalLabel = true }) =>
  `<div class="field${span ? ' span-2' : ''}" data-field="${name}">
  <label for="f-${name}">${esc(label)}${!required && optionalLabel ? ' <span class="optional">(optional)</span>' : ''}</label>
  <input id="f-${name}" name="${name}" type="${type}"${required ? ' required' : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${
    hint ? ` aria-describedby="f-${name}-hint"` : ''
  } ${attrs}>
  ${hint ? `<p class="field-hint" id="f-${name}-hint">${esc(hint)}</p>` : ''}
  <p class="field-error" id="f-${name}-error"></p>
</div>`;

const select = ({ name, label, options, required = true, placeholder = 'Choose one', span = false, reason }) =>
  `<div class="field${span ? ' span-2' : ''}" data-field="${name}"${ph(reason)}>
  <label for="f-${name}">${esc(label)}${required ? '' : ' <span class="optional">(optional)</span>'}</label>
  <select id="f-${name}" name="${name}"${required ? ' required' : ''}>
    <option value="">${esc(placeholder)}</option>
    ${options.map((o) => `<option>${esc(o)}</option>`).join('')}
  </select>
  <p class="field-error" id="f-${name}-error"></p>
</div>`;

const textarea = ({ name, label, required = false, rows = 4, placeholder = '' }) =>
  `<div class="field span-2" data-field="${name}">
  <label for="f-${name}">${esc(label)}${required ? '' : ' <span class="optional">(optional)</span>'}</label>
  <textarea id="f-${name}" name="${name}" rows="${rows}"${required ? ' required' : ''} maxlength="2000" placeholder="${esc(placeholder)}"></textarea>
  <p class="field-error" id="f-${name}-error"></p>
</div>`;

const consent = (withMarketing) => `<div class="field span-2" data-field="consent">
  <label class="check"><input type="checkbox" name="consent" value="yes" required> <span>I agree that Coffeur Sdn Bhd may store my details and contact me about this submission, as described in the <a href="/privacy/" target="_blank">privacy notice</a>.</span></label>
  <p class="field-error" id="f-consent-error"></p>
</div>${
  withMarketing
    ? `<div class="field span-2"><label class="check"><input type="checkbox" name="marketing" value="yes"> <span>Send me Coffeur news and promotions. You can unsubscribe at any time.</span></label></div>`
    : ''
}`;

const guard = `<div class="hp-field" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>`;

const actions = (label, note) => `<div class="form-actions span-2">
  <button class="btn btn--gold" type="submit">${icon('send')}<span>${esc(label)}</span></button>
  <p class="form-status small" data-form-status role="status" aria-live="polite">${note ? esc(note) : ''}</p>
</div>`;

export function enquiryForm() {
  const choices = OPPORTUNITIES.map(
    (o, i) => `<label class="choice"><input type="radio" name="interest" value="${o.id}"${i === 0 ? ' checked' : ''}><strong>${esc(
      o.title
    )}</strong><span>${esc(
      {
        licensing: 'Open and run a Coffeur outlet',
        investor: 'Invest in Coffeur’s expansion',
        wholesale: 'Stock or distribute Healthy Mix',
        export: 'Import Coffeur products overseas'
      }[o.id]
    )}</span></label>`
  ).join('');
  return `<form class="form" data-form="enquiry" ${endpoint()} novalidate>
  <fieldset class="field" data-field="interest">
    <legend>What would you like to discuss?</legend>
    <div class="choice-grid choice-grid--4" style="margin-top:10px">${choices}</div>
    <p class="field-error" id="f-interest-error"></p>
  </fieldset>
  <div class="form-grid">
    ${field({ name: 'name', label: 'Full name', autocomplete: 'name' })}
    ${field({ name: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel', hint: 'Include the country code if you are outside Malaysia.' })}
    ${field({ name: 'email', label: 'Email', type: 'email', autocomplete: 'email', span: true })}
    ${select({ name: 'state', label: 'Preferred state / location', options: STATES })}
    ${field({ name: 'city', label: 'City, area or country', required: false })}
    ${select({
      name: 'budget',
      label: 'Investment budget',
      options: BUDGETS,
      reason: 'Budget ranges to be confirmed by Coffeur'
    })}
    ${select({ name: 'experience', label: 'Business experience', options: EXPERIENCE })}
    ${select({ name: 'premises', label: 'Proposed premises', options: PREMISES })}
    ${field({ name: 'premisesDetail', label: 'Premises location and size', required: false })}
    ${textarea({ name: 'remarks', label: 'Remarks', placeholder: 'Anything else we should know, such as timeline or questions' })}
    ${consent(true)}
    ${guard}
    ${actions('Send enquiry', 'Our business development team replies within two working days.')}
  </div>
</form>`;
}

export function careersForm() {
  return `<form class="form" data-form="careers" ${endpoint()} novalidate>
  <div class="form-grid">
    ${field({ name: 'name', label: 'Full name', autocomplete: 'name' })}
    ${field({ name: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel' })}
    ${field({ name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
    ${select({ name: 'position', label: 'Position', options: positionOptions })}
    ${field({ name: 'location', label: 'Current location', autocomplete: 'address-level2', hint: 'Town and state, for example Shah Alam, Selangor.', span: true })}
    <div class="field span-2" data-field="cv">
      <span class="label" id="f-cv-label">CV</span>
      <div class="dropzone" data-dropzone>
        ${icon('upload')}
        <strong data-dropzone-text>Drop your CV here or choose a file</strong>
        <span class="small">PDF or Word document, up to 5 MB</span>
        <input id="f-cv" name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required aria-labelledby="f-cv-label" aria-describedby="f-cv-error">
      </div>
      <p class="field-error" id="f-cv-error"></p>
    </div>
    ${textarea({ name: 'remarks', label: 'Remarks', placeholder: 'Your availability, experience or anything else we should know' })}
    ${consent(false)}
    ${guard}
    ${actions('Send application')}
  </div>
</form>`;
}

export function contactForm() {
  return `<form class="form" data-form="contact" ${endpoint()} novalidate>
  <div class="form-grid">
    ${field({ name: 'name', label: 'Full name', autocomplete: 'name' })}
    ${field({ name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
    ${field({ name: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel', required: false })}
    ${select({ name: 'topic', label: 'Topic', options: TOPICS })}
    ${textarea({ name: 'message', label: 'Message', required: true, rows: 5 })}
    ${consent(true)}
    ${guard}
    ${actions('Send message')}
  </div>
</form>`;
}
