/**
 * Company profile content. Wording follows Coffeur's own "Company Profile 2026" (Drive: 04 - Company Profile &
 * History) unless a line is marked as a placeholder. Brief 04: all descriptions, dates, figures and claims need
 * Coffeur's approval before publication.
 */
export const intro = {
  summary:
    'Coffeur is a homegrown Malaysian café brand founded in Pahang in 2022. What began as a small home-based coffee journey has grown into a developing café network serving customers through multiple outlet formats.',
  today:
    'Today, Coffeur focuses on creating consistent café experiences, building strong customer relationships and developing scalable systems to support long-term growth.'
};

export const focus = [
  { icon: 'coffee', title: 'Café experience', text: 'Creating a warm, comfortable and memorable café experience for every customer.' },
  { icon: 'award', title: 'Product consistency', text: 'Ensuring every cup and every product is consistent in quality, taste and presentation.' },
  { icon: 'users', title: 'Customer relationship', text: 'Building genuine relationships and becoming a café brand that customers trust and love.' },
  { icon: 'chart-no-axes-combined', title: 'Business growth', text: 'Growing strategically through strong systems, capable teams and sustainable business practices.' }
];

export const vision =
  "To become one of Malaysia's recognised homegrown café brands, known for consistency, accessibility and meaningful customer experiences.";
export const mission =
  'To deliver enjoyable café experiences through quality products, reliable operations, continuous improvement and strong customer relationships.';

export const values = [
  { icon: 'medal', title: 'Consistency', text: 'Delivering reliable quality and experience across every Coffeur touchpoint.' },
  { icon: 'heart', title: 'Customer focus', text: 'Listening to our customers and continually creating experiences that matter.' },
  { icon: 'chart-column', title: 'Continuous improvement', text: 'Always learning, improving and finding better ways to operate.' },
  { icon: 'sprout', title: 'Growth', text: 'Growing our people, business, partnerships and opportunities together.' }
];

/* Journey: profile page 3. The home-based details come from Coffeur's earlier About page (2022). */
export const milestones = [
  { year: '2022', title: 'The beginning', text: 'Coffeur was founded in Pahang as a small home-based coffee journey with a big dream.' },
  { year: '2023', title: 'First outlet opened', text: 'We opened our first outlet and started building our café community.' },
  { year: '2024', title: 'Expanding our presence', text: 'More outlets and stronger systems were added to serve more customers across different locations.' },
  { year: '2025', title: 'Stronger brand, greater impact', text: 'Our brand continues to grow with a larger community, stronger operations and increasing trust from our customers.' },
  { year: '2026', title: 'Built for the future', text: 'We are scaling further and aiming higher, bringing Coffeur to more communities.', now: true }
];

export const homeBeginnings = [
  { title: 'Recipes at home', text: 'The first recipes were developed on a basic coffee machine at home.' },
  { title: 'Free samples, honest feedback', text: 'Samples went out to the first customers, and their feedback shaped every recipe.' },
  { title: 'A barista station in a spare room', text: 'A small home barista station served the customers who kept coming back.' }
];

/* Figures: profile pages 3 and 5. */
export const numbers = [
  { value: 4, suffix: '', label: 'Active outlets serving customers every day' },
  { value: 20, suffix: 'K+', label: 'Customers in our growing community database' },
  { value: 600, suffix: 'K+', label: 'Followers across our social media channels' },
  { value: 10, suffix: '', label: 'Outlets targeted for 2026' },
  { value: 50, suffix: '', label: 'Outlets targeted for 2027' }
];
export const targetsNote = 'Targets are our plans and projections based on current strategies.';

/* Business formats: profile page 4. */
export const formats = [
  {
    id: 'shop-lot',
    title: 'Shop lot café',
    text: 'Full café experience with dine-in seating, beverages, meals and desserts.',
    img: 'outlets/kuala-lipis'
  },
  {
    id: 'mall',
    title: 'Mall / commercial outlet',
    text: 'Compact café format designed for high-traffic shopping malls and commercial locations.',
    img: 'outlets/aeon-kiosk'
  },
  {
    id: 'petrol',
    title: 'Petrol station café',
    text: 'Convenient café concept designed for motorists, travellers and surrounding communities.',
    img: 'outlets/petrol-station'
  },
  {
    id: 'kiosk',
    title: 'Kiosk / pop-up outlet',
    text: 'Flexible and mobile setup ideal for events, exhibitions and short-term activations.',
    img: 'outlets/kiosk-couple'
  }
];

/* Product ecosystem: profile page 4 (menu photos from the café menu). */
export const ecosystem = [
  {
    title: 'Coffee',
    text: 'Espresso-based beverages, signature lattes and customer favourites.',
    items: ['caramel-macchiato', 'spanish-latte', 'coffeur-latte']
  },
  {
    title: 'Refreshing drinks',
    text: 'Refreshing drinks made for every mood and moment.',
    items: ['matcha', 'chocolate', 'strawberry-lemonade-sparkling']
  },
  {
    title: 'Frappe',
    text: 'Ice-blended beverages with multiple flavours and toppings.',
    items: ['avocado-frappe', 'pistachio-frappe', 'mocha-chip-frappe']
  },
  {
    title: 'Retail: premix coffee',
    text: 'Premium premix coffee with MCT oil and stevia. Rich taste, convenient and better for you.',
    items: []
  }
];

/* The business system: profile page 6 (a real sequence, so it is numbered). */
export const systemSteps = [
  { title: 'Market research & site selection', text: 'Data-driven location evaluation to identify high-potential areas.' },
  { title: 'Design & layout', text: 'Functional, efficient and on-brand design for optimal operations.' },
  { title: 'Supply chain & equipment', text: 'Centralised procurement for quality equipment and cost efficiency.' },
  { title: 'Training & onboarding', text: 'Comprehensive training for operators and teams to deliver excellence.' },
  { title: 'Operations support', text: 'SOPs, checklists and ongoing guidance for smooth daily operations.' },
  { title: 'Performance & growth', text: 'Data tracking, KPI monitoring and growth strategies for every outlet.' }
];

export const partnerSupport = [
  { icon: 'badge-check', title: 'Brand licence', items: ['Brand usage', 'Marketing materials', 'Brand guidelines'] },
  { icon: 'coffee', title: 'Product & recipes', items: ['Signature recipes', 'Product innovation', 'Quality standards'] },
  { icon: 'graduation-cap', title: 'Training & manuals', items: ['Training programmes', 'Operation manuals', 'SOPs & checklists'] },
  { icon: 'megaphone', title: 'Marketing support', items: ['Social media content', 'Promotions calendar', 'Campaign support'] },
  { icon: 'truck', title: 'Supply chain support', items: ['Ingredients supply', 'Equipment sourcing', 'Cost-effective solutions'] },
  { icon: 'headset', title: 'Operations support', items: ['Outlet setup guidance', 'Ongoing consultation', 'Issue resolution'] },
  { icon: 'chart-column', title: 'Performance reporting', items: ['Sales reports', 'KPI tracking', 'Actionable insights'] },
  { icon: 'users', title: 'Community & network', items: ['Partner community', 'Knowledge sharing', 'Collaboration opportunities'] }
];

export const quality = [
  { title: 'Standardised recipes', text: 'Every drink tastes the same, every time.' },
  { title: 'Quality ingredients', text: 'We source premium ingredients for the best taste.' },
  { title: 'Regular audits', text: 'Routine checks maintain standards at every outlet.' },
  { title: 'Customer experience', text: 'Memorable experiences that keep customers coming back.' }
];

/* Why partner: profile page 7. */
export const whyPartner = [
  { icon: 'store', title: 'Proven business model', text: 'Operating systems that work.' },
  { icon: 'award', title: 'Strong brand equity', text: 'A growing Malaysian coffee brand.' },
  { icon: 'trending-up', title: 'Attractive growth potential', text: 'Rising demand for quality coffee.' },
  { icon: 'handshake', title: 'Partner-friendly system', text: 'Easy to operate and sustainable.' },
  { icon: 'map-pin', title: 'Expanding footprint', text: 'Multi-location opportunities across Malaysia.' },
  { icon: 'heart', title: 'A coffee community', text: 'Grow together with Coffeur.' }
];

export const nextChapter = [
  { year: '2024–2025', title: 'Build the base', text: 'Perfect our systems and grow awareness.' },
  { year: '2026', title: 'Expansion mode', text: 'Open more outlets across Malaysia.', now: true },
  { year: '2027', title: 'National growth', text: 'Become a leading local coffee brand.' },
  { year: '2028+', title: 'Beyond Malaysia', text: 'Take Coffeur to regional markets.' }
];
