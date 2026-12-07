/**
 * "Ask Coffeur": a scripted assistant (brief 13). It answers from approved company information only,
 * points visitors to the right page, and can collect contact details for the team. No AI service is
 * involved, so there are no usage costs; the answers live in this file.
 */
import { site, shops } from '../content/site.js';
import { outlets } from '../content/outlets.js';
import { submit, buildPayload, makeRef } from './form-rules.js';

const open = outlets.filter((o) => o.status === 'operating');
const soon = outlets.filter((o) => o.status === 'coming-soon');
const outletLine = `You can find Coffeur at ${open
  .map((o) => `${o.name} (${o.state})`)
  .join(', ')
  .replace(/, ([^,]*)$/, ' and $1')}. ${soon.map((o) => `${o.name} in ${o.state}`).join(', ')} is coming soon.`;

const ANSWERS = {
  greet: {
    text: 'Hi! I can help with business opportunities, Coffeur Healthy Mix, our menu, outlets, careers and contact details. What would you like to know?'
  },
  licensing: {
    text: 'Coffeur licenses four formats: a shop lot café, a mall or commercial outlet, a petrol station café, and a kiosk or pop-up. Partners get the brand licence, recipes, training, marketing, supply and operations support.',
    links: [
      ['How licensing works', '/business-opportunities/#system'],
      ['Start a licensing enquiry', '/business-opportunities/?type=licensing#enquire']
    ]
  },
  invest: {
    text: 'Coffeur runs 4 outlets today and targets 10 outlets in 2026 and 50 in 2027. These are plans and projections based on current strategies. Investors can reach our team through the enquiry form.',
    links: [['Investor enquiry', '/business-opportunities/?type=investor#enquire']]
  },
  premix: {
    text: 'Coffeur Healthy Mix is premix coffee with MCT oil and stevia: 12 single-serve 25 g sachets in a 300 g box. You can buy it on Shopee or TikTok Shop.',
    links: [...shops.map((s) => [`Buy on ${s.label}`, s.url]), ['Product details', '/products/']]
  },
  trade: {
    text: 'Healthy Mix is available for wholesale, distribution and export. Export orders start at 1,000 boxes with a production lead time of about 30 days, and Halal, HACCP, GMP and MeSTI documents are available on request.',
    links: [
      ['Wholesale or distribution enquiry', '/business-opportunities/?type=wholesale#enquire'],
      ['Export enquiry', '/business-opportunities/?type=export#enquire']
    ]
  },
  menu: {
    text: 'Our menu covers coffee, non-coffee drinks, frappes, croffles and cone ice cream. Prices and availability vary by outlet.',
    links: [['See the menu', '/menu/']]
  },
  outlets: { text: outletLine, links: [['All outlets', '/outlets/']] },
  hours: {
    text: 'Opening hours can differ between outlets. For today’s hours, check our social channels or get in touch.',
    links: [['Contact us', '/contact/']]
  },
  careers: {
    text: 'We are growing and hiring for our outlets and head office. See the open roles and apply online with your CV.',
    links: [['Careers', '/careers/']]
  },
  delivery: {
    text: 'You can order Coffeur through our delivery partners, foodpanda and Halo Delivery.',
    links: [['Our outlets and delivery', '/outlets/']]
  },
  app: { text: 'The Coffeur app is coming soon to iOS and Android. Download links go live on release day.' },
  halal: {
    text: 'Coffeur Healthy Mix has a Halal product certificate available, along with HACCP, GMP and MeSTI certification. For questions about a specific outlet, contact us.',
    links: [['Contact us', '/contact/']]
  },
  contact: {
    text: `Email ${site.email} or call ${site.phoneDisplay}. You can also send a message through the contact page.`,
    links: [
      ['Email us', `mailto:${site.email}`],
      ['Contact page', '/contact/']
    ]
  },
  thanks: { text: 'You’re welcome! Anything else I can help with?' },
  fallback: {
    text: 'I’m not sure about that one. I can help with business opportunities, Healthy Mix, the menu, outlets, careers and contact details, or I can pass your details to our team.'
  }
};

const INTENTS = [
  ['licensing', ['licen', 'lesen', 'franchis', 'francais', 'open a', 'open an', 'own outlet', 'kiosk', 'partner', 'business opportunit', 'peluang']],
  ['invest', ['invest', 'pelabur', 'shareholder', 'funding', 'modal']],
  ['trade', ['wholesale', 'distribut', 'export', 'import', 'oem', 'borong', 'pengedar', 'moq', 'carton', 'stockist', 'reseller']],
  ['premix', ['premix', 'healthy mix', 'mct', 'stevia', 'sachet', 'instant', 'shopee', 'tiktok shop', 'buy', 'beli']],
  ['menu', ['menu', 'drink', 'latte', 'frappe', 'croffle', 'ice cream', 'aiskrim', 'matcha', 'minuman', 'price', 'harga']],
  ['outlets', ['outlet', 'where', 'location', 'lokasi', 'kedai', 'cawangan', 'lipis', 'lunas', 'aeon', 'shah alam', 'damansara', 'lotus', 'dayabumi', 'near me', 'branch']],
  ['hours', ['hour', 'opening', 'what time', 'open today', 'close', 'closing', 'buka', 'tutup', 'waktu']],
  ['careers', ['job', 'career', 'hiring', 'vacanc', 'kerja', 'jawatan', 'barista', 'apply', 'cv', 'resume', 'intern']],
  ['delivery', ['deliver', 'foodpanda', 'halo', 'penghantaran']],
  ['app', ['app', 'aplikasi', 'download', 'ios', 'android']],
  ['halal', ['halal']],
  ['contact', ['contact', 'email', 'phone', 'call', 'hubungi', 'whatsapp', 'number', 'nombor']],
  ['human', ['talk to', 'speak', 'agent', 'human', 'someone', 'call me', 'call back', 'leave my', 'my details']],
  ['thanks', ['thank', 'terima kasih', 'tq']],
  ['greet', ['hi', 'hello', 'hai', 'salam', 'assalam', 'good morning', 'good afternoon', 'hey']]
];

/** Best-matching intent for free text; exported for tests. */
export function matchIntent(input) {
  const text = ` ${String(input).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ')} `;
  let best = null;
  let score = 0;
  for (const [id, words] of INTENTS) {
    const s = words.filter((w) => (w.length <= 3 ? text.includes(` ${w} `) : text.includes(w))).length;
    if (s > score) {
      best = id;
      score = s;
    }
  }
  return best ?? 'fallback';
}

const CHIPS = [
  ['Business opportunities', 'licensing'],
  ['Healthy Mix', 'premix'],
  ['Menu', 'menu'],
  ['Outlets', 'outlets'],
  ['Careers', 'careers'],
  ['Talk to our team', 'human']
];
const TOPICS = ['Licensing', 'Investor', 'Wholesale / distribution', 'Import / export', 'Something else'];

export function initChat() {
  const root = document.querySelector('[data-chat]');
  const toggle = root.querySelector('[data-chat-toggle]');
  const panel = root.querySelector('#chat-panel');
  const log = root.querySelector('[data-chat-log]');
  const chips = root.querySelector('[data-chat-chips]');
  const form = root.querySelector('[data-chat-form]');
  const input = form.querySelector('input');
  const endpoint = document.querySelector('[data-form]')?.dataset.endpoint ?? root.dataset.endpoint ?? '';
  let lead = null; // { step, name, contact, topic }
  let greeted = false;

  const say = (text, { me = false, links = [] } = {}) => {
    const msg = document.createElement('div');
    msg.className = `chat__msg${me ? ' chat__msg--me' : ''}`;
    msg.textContent = text;
    if (links.length) {
      const wrap = document.createElement('div');
      wrap.style.marginTop = '8px';
      wrap.style.display = 'grid';
      wrap.style.gap = '4px';
      for (const [label, href] of links) {
        const a = document.createElement('a');
        // Site links are written root-relative; follow the deploy's base path (e.g. GitHub Pages).
        a.href = href.startsWith('/') && !href.startsWith('//') ? import.meta.env.BASE_URL + href.slice(1) : href;
        a.textContent = label;
        if (/^https?:/.test(href)) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        wrap.append(a);
      }
      msg.append(wrap);
    }
    log.append(msg);
    log.scrollTop = log.scrollHeight;
  };

  const setChips = (list) => {
    chips.replaceChildren(
      ...list.map(([label, value]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chat__chip';
        b.textContent = label;
        b.addEventListener('click', () => handle(value, label));
        return b;
      })
    );
  };

  const answer = (id) => {
    const a = ANSWERS[id] ?? ANSWERS.fallback;
    say(a.text, { links: a.links });
    setChips(id === 'fallback' ? [...CHIPS.slice(0, 2), CHIPS[5]] : CHIPS);
  };

  async function sendLead() {
    say('Sending your details…');
    const ref = makeRef();
    const payload = buildPayload('chat', { name: lead.name, contact: lead.contact, topic: lead.topic, consent: 'yes' }, { ref, page: location.pathname });
    const res = await submit(payload, endpoint);
    if (res.ok) {
      say(`Thanks, ${lead.name}. Our team will contact you soon. Your reference is ${res.ref}.`);
      if (res.demo) say('Preview mode: the assistant is not connected to Coffeur’s Google Sheet yet, so nothing was sent.');
    } else say(res.error);
    lead = null;
    setChips(CHIPS);
  }

  function handle(value, label) {
    if (label) say(label, { me: true });
    if (lead) return leadStep(value);
    if (value === 'human') {
      lead = { step: 'name' };
      say('Happy to connect you with our team. What is your name?');
      setChips([['Cancel', '__cancel']]);
      input.focus();
      return;
    }
    answer(value);
  }

  function leadStep(value) {
    if (value === '__cancel') {
      lead = null;
      say('No problem. What else can I help with?');
      setChips(CHIPS);
      return;
    }
    if (lead.step === 'name') {
      if (String(value).trim().length < 2) return say('Please type your name.');
      lead.name = String(value).trim().slice(0, 80);
      lead.step = 'contact';
      say(`Thanks, ${lead.name}. What is the best phone number or email to reach you?`);
      return;
    }
    if (lead.step === 'contact') {
      const v = String(value).trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\+?\d{8,15}$/.test(v.replace(/[\s\-().]/g, ''));
      if (!ok) return say('That doesn’t look like a phone number or email. Could you check it?');
      lead.contact = v.slice(0, 120);
      lead.step = 'topic';
      say('What would you like to talk about?');
      setChips([...TOPICS.map((t) => [t, t]), ['Cancel', '__cancel']]);
      return;
    }
    if (lead.step === 'topic') {
      lead.topic = String(value).slice(0, 60);
      lead.step = 'confirm';
      say('Coffeur Sdn Bhd will store these details and contact you about this enquiry, as described in our privacy notice. Shall I send them?', {
        links: [['Privacy notice', '/privacy/']]
      });
      setChips([
        ['Send my details', '__send'],
        ['Cancel', '__cancel']
      ]);
      return;
    }
    if (lead.step === 'confirm' && value === '__send') sendLead();
  }

  const setOpen = (isOpen) => {
    root.classList.toggle('is-open', isOpen);
    root.classList.add('has-opened');
    toggle.setAttribute('aria-expanded', String(isOpen));
    panel.inert = !isOpen;
    if (isOpen) {
      if (!greeted) {
        greeted = true;
        answer('greet');
      }
      setTimeout(() => input.focus(), 50);
    }
  };
  toggle.addEventListener('click', () => setOpen(!root.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    say(text, { me: true });
    if (lead) leadStep(text);
    else {
      const id = matchIntent(text);
      if (id === 'human') handle('human');
      else answer(id);
    }
  });
}
