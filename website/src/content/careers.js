/**
 * Careers (brief 10). Coffeur has not supplied a list of open roles yet: these are the typical café and
 * head-office roles for a growing chain, flagged for HR to confirm or replace before launch.
 */
export const roles = {
  placeholder: 'Open roles to be confirmed by Coffeur HR before publication',
  items: [
    {
      id: 'barista',
      title: 'Barista',
      type: 'Full-time / part-time',
      where: 'Outlets across Klang Valley, Pahang and Perak',
      text: 'Prepare every drink to Coffeur standards and look after customers at the counter.'
    },
    {
      id: 'outlet-supervisor',
      title: 'Outlet supervisor',
      type: 'Full-time',
      where: 'Klang Valley',
      text: 'Lead a small team, run daily operations and keep quality consistent shift after shift.'
    },
    {
      id: 'kiosk-crew',
      title: 'Kiosk crew',
      type: 'Full-time / part-time',
      where: 'Mall kiosks, Selangor',
      text: 'Serve customers quickly in a high-traffic mall kiosk and keep the counter spotless.'
    },
    {
      id: 'business-development',
      title: 'Business development executive',
      type: 'Full-time',
      where: 'Head office',
      text: 'Support licensing, wholesale and distribution enquiries from first call to signed partner.'
    }
  ]
};

export const perks = [
  { icon: 'graduation-cap', title: 'Training from day one', text: 'Learn the Coffeur recipes, SOPs and service standards with structured training.' },
  { icon: 'trending-up', title: 'Room to grow', text: 'We are opening more outlets, so there are more chances to step up and lead.' },
  { icon: 'users', title: 'A team that has your back', text: 'Work with people who care about every cup and every customer.' }
];

/* Shown in the application form's "position" select, plus a general option. */
export const positionOptions = [...roles.items.map((r) => r.title), 'Other / general application'];
