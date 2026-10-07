/*
 * Coffeur — shared content for both mockup directions.
 *
 * Real (from coffeur.com, Facebook, Instagram and packaging): names, categories,
 * calories + prep time where given, address, phone, email, links, follower counts.
 * Anything marked `sample: true` is placeholder copy for this mockup and should be
 * replaced with Coffeur's own data (prices, opening hours, review quotes, descriptions).
 */
window.COFFEUR = (function () {
  var IMG = '../assets/img/';

  var brand = {
    name: 'Coffeur',
    tagline: 'Till the last sip',
    phone: '+60 11-4000 0764',
    phoneHref: 'tel:+601140000764',
    email: 'info@coffeur.com',
    foodpanda: 'https://www.foodpanda.my/restaurant/zhwa/coffeur-makmur',
    premix: 'https://tr.ee/gC910L',
    instagram: 'https://www.instagram.com/coffeurofficial',
    instagramHandle: '@coffeurofficial',
    tiktok: 'https://www.tiktok.com/@coffeurofficial',
    youtube: 'https://www.youtube.com/@coffeur',
    facebook: 'https://www.facebook.com/profile.php?id=100083275360442',
    followers: { instagram: '297K', facebook: '9.7K' },
    recommend: { percent: 100, reviews: 16 },
    prep: '2–7 min'
  };

  var services = [
    { id: 'dine-in', label: 'Dine-in', icon: 'utensils' },
    { id: 'booking', label: 'Online booking', icon: 'calendar-check' },
    { id: 'takeout', label: 'Takeout', icon: 'shopping-bag' },
    { id: 'delivery', label: 'Delivery', icon: 'bike' }
  ];

  var outlets = [
    {
      id: 'lipis',
      name: 'Kuala Lipis',
      venue: 'Pusat Perniagaan Makmur',
      address: '2, Pusat Perniagaan Makmur, 27200 Kuala Lipis, Pahang',
      hours: 'Open daily, 8am to 11pm',
      hoursSample: true,
      maps: 'https://www.google.com/maps/search/?api=1&query=Coffeur+2+Pusat+Perniagaan+Makmur+Kuala+Lipis',
      img: IMG + 'outlet-kiosk.webp'
    },
    {
      id: 'mutiara',
      name: 'Mutiara Damansara',
      venue: 'Kafe Coffeur at Lotus’s',
      address: 'Lotus’s Mutiara Damansara, 47800 Petaling Jaya, Selangor',
      addressSample: true,
      hours: 'Open daily, 10am to 10pm',
      hoursSample: true,
      maps: 'https://www.google.com/maps/search/?api=1&query=Kafe+Coffeur+Lotus%27s+Mutiara+Damansara',
      img: IMG + 'outlet-mutiara.webp'
    }
  ];

  var categories = [
    { id: 'coffee', name: 'Coffee', note: 'Espresso drinks, hot or iced.' },
    { id: 'bottles', name: 'Bottles', note: 'Bottled cold. Shake well before drinking.' },
    { id: 'frappe', name: 'Frappe', note: 'Blended with ice and topped with cream.' },
    { id: 'non-coffee', name: 'Non-coffee', note: 'Chocolate, matcha and fruit, no caffeine kick.' },
    { id: 'croffle', name: 'Croffle', note: 'Croissant dough pressed in a waffle iron, with your pick of sauce.' },
    { id: 'extras', name: 'Extras', note: 'Something on the side.' }
  ];

  /*
   * flavour  → palette used by Direction B illustrations and card colours
   * vessel   → cup | glass | frappe | bottle | croffle | scoop
   * img      → real cut-out (transparent) or photo, when Coffeur supplied one
   */
  var items = [
    // Coffee
    { id: 'americano', cat: 'coffee', name: 'Americano', price: 7.9, flavour: 'americano', vessel: 'cup',
      desc: 'A double shot of espresso lengthened with water. Clean and bold, no milk.' },
    { id: 'latte', cat: 'coffee', name: 'Latte', price: 9.9, flavour: 'latte', vessel: 'cup',
      desc: 'Espresso with plenty of milk and a thin layer of foam.' },
    { id: 'cappuccino', cat: 'coffee', name: 'Cappuccino', price: 9.9, flavour: 'cappuccino', vessel: 'cup',
      desc: 'Espresso, steamed milk and a thick cap of foam in equal parts.' },
    { id: 'mocha', cat: 'coffee', name: 'Mocha', price: 11.9, flavour: 'mocha', vessel: 'cup', signature: true,
      img: IMG + 'iced-mocha.webp', cutout: true,
      desc: 'Espresso, chocolate and cold milk, poured over ice.' },
    { id: 'caramel-latte', cat: 'coffee', name: 'Caramel Latte', price: 11.9, flavour: 'caramel', vessel: 'cup',
      desc: 'Our latte with caramel stirred through.' },
    { id: 'caramel-macchiato', cat: 'coffee', name: 'Caramel Macchiato', price: 12.9, flavour: 'caramel', vessel: 'cup',
      signature: true, kcal: 350, img: IMG + 'iced-caramel-macchiato.webp', cutout: true,
      desc: 'Vanilla milk over ice, marked with espresso and finished with caramel drizzle.' },
    { id: 'hazelnut-latte', cat: 'coffee', name: 'Hazelnut Latte', price: 11.9, flavour: 'hazelnut', vessel: 'cup',
      desc: 'A latte sweetened with toasted hazelnut.' },
    { id: 'butterscotch-latte', cat: 'coffee', name: 'Butterscotch Latte', price: 11.9, flavour: 'butterscotch', vessel: 'cup',
      desc: 'A latte with buttery butterscotch.' },
    { id: 'vanilla-latte', cat: 'coffee', name: 'Vanilla Latte', price: 11.9, flavour: 'vanilla', vessel: 'cup',
      desc: 'A latte with a soft vanilla sweetness.' },
    { id: 'salted-caramel-latte', cat: 'coffee', name: 'Salted Caramel Latte', price: 12.9, flavour: 'caramel', vessel: 'cup',
      desc: 'Caramel with a pinch of sea salt, stirred into a latte.' },
    { id: 'salted-caramel-hazelnut-latte', cat: 'coffee', name: 'Salted Caramel Hazelnut Latte', price: 13.9,
      flavour: 'hazelnut', vessel: 'cup', desc: 'Salted caramel and hazelnut in one latte.' },
    { id: 'toffee-nut-latte', cat: 'coffee', name: 'Toffee Nut Latte', price: 12.9, flavour: 'toffee', vessel: 'cup',
      desc: 'A latte with toffee and toasted nut.' },

    // Bottles
    { id: 'bottle-butterscotch', cat: 'bottles', name: 'Butterscotch', price: 13.9, flavour: 'butterscotch', vessel: 'bottle',
      signature: true, kcal: 400, img: IMG + 'bottle-butterscotch.webp', cutout: true,
      desc: 'Espresso, milk and butterscotch, bottled cold. Shake well before drinking.' },
    { id: 'bottle-spanish-latte', cat: 'bottles', name: 'Spanish Latte', price: 13.9, flavour: 'latte', vessel: 'bottle',
      desc: 'Espresso with sweetened condensed milk, bottled cold.' },
    { id: 'bottle-salted-caramel', cat: 'bottles', name: 'Salted Caramel', price: 13.9, flavour: 'caramel', vessel: 'bottle',
      desc: 'Salted caramel coffee, bottled cold.' },
    { id: 'bottle-caramel-macchiato', cat: 'bottles', name: 'Caramel Macchiato', price: 13.9, flavour: 'caramel', vessel: 'bottle',
      desc: 'Our caramel macchiato, bottled to take anywhere.' },
    { id: 'bottle-chocolate-signature', cat: 'bottles', name: 'Chocolate Signature', price: 14.9, flavour: 'chocolate',
      vessel: 'bottle', signature: true, kcal: 600, img: IMG + 'bottle-chocolate-signature.webp', cutout: true,
      desc: 'Our signature chocolate coffee, bottled cold. Shake well before drinking.' },

    // Frappe
    { id: 'frappe-hazelnut-mocha', cat: 'frappe', name: 'Hazelnut Mocha Frappe', price: 14.9, flavour: 'mocha', vessel: 'frappe',
      signature: true, kcal: 520, img: IMG + 'frappe-hazelnut-mocha.webp', cutout: true,
      desc: 'Mocha and hazelnut blended with ice, topped with whipped cream and chocolate drizzle.' },
    { id: 'frappe-caramel', cat: 'frappe', name: 'Caramel Frappe', price: 13.9, flavour: 'caramel', vessel: 'frappe',
      desc: 'Iced coffee blended with caramel and topped with cream.' },
    { id: 'frappe-caramel-cookie', cat: 'frappe', name: 'Caramel Cookies Crumble Frappe', price: 14.9, flavour: 'caramel',
      vessel: 'frappe', img: IMG + 'frappe-caramel-cookie.webp',
      desc: 'Caramel frappe with cookie crumble and a caramel drizzle down the cup.' },
    { id: 'frappe-mocha-chip', cat: 'frappe', name: 'Mocha Chip Frappe', price: 14.9, flavour: 'chocolate', vessel: 'frappe',
      img: IMG + 'frappe-mocha-chip.webp', desc: 'Mocha blended with chocolate chips, finished with chocolate drizzle.' },
    { id: 'frappe-mango', cat: 'frappe', name: 'Mango Frappe', price: 13.9, flavour: 'mango', vessel: 'frappe',
      desc: 'Sweet mango blended with ice and topped with cream.' },
    { id: 'frappe-matcha', cat: 'frappe', name: 'Premium Matcha Frappe', price: 14.9, flavour: 'matcha', vessel: 'frappe',
      img: IMG + 'frappe-matcha.webp', desc: 'Matcha blended with milk and ice, whipped cream and caramel on top.' },
    { id: 'frappe-biscoff', cat: 'frappe', name: 'Lotus Biscoff Frappe', price: 14.9, flavour: 'biscoff', vessel: 'frappe',
      desc: 'Blended with Lotus Biscoff spread and finished with biscuit crumbs.' },

    // Non-coffee
    { id: 'nc-chocolate-signature', cat: 'non-coffee', name: 'Chocolate Signature', price: 10.9, flavour: 'chocolate', vessel: 'cup',
      desc: 'Our signature chocolate with milk, no coffee.' },
    { id: 'nc-chocolate-vanilla', cat: 'non-coffee', name: 'Chocolate French Vanilla', price: 11.9, flavour: 'chocolate', vessel: 'cup',
      desc: 'Chocolate and French vanilla with milk.' },
    { id: 'nc-mango', cat: 'non-coffee', name: 'Mango', price: 9.9, flavour: 'mango', vessel: 'cup',
      desc: 'Sweet mango over ice.' },
    { id: 'nc-strawberry', cat: 'non-coffee', name: 'Strawberry', price: 9.9, flavour: 'strawberry', vessel: 'cup',
      desc: 'Strawberry with cold milk over ice.' },
    { id: 'nc-matcha', cat: 'non-coffee', name: 'Matcha', price: 10.9, flavour: 'matcha', vessel: 'cup',
      desc: 'Matcha whisked into cold milk over ice.' },
    { id: 'nc-matcha-strawberry', cat: 'non-coffee', name: 'Matcha Strawberry', price: 11.9, flavour: 'matcha-strawberry', vessel: 'cup',
      desc: 'Matcha layered over strawberry milk.' },
    { id: 'nc-pomegranate', cat: 'non-coffee', name: 'Pomegranate', price: 9.9, flavour: 'pomegranate', vessel: 'glass',
      kcal: 345, desc: 'A bright pomegranate cooler over ice.' },

    // Croffle
    { id: 'croffle-nutella', cat: 'croffle', name: 'Croffle Nutella', price: 9.9, flavour: 'nutella', vessel: 'croffle',
      signature: true, kcal: 250, img: IMG + 'croffle-nutella.webp', cutout: true,
      desc: 'A crisp, buttery croffle with Nutella drizzled across the top.' },
    { id: 'croffle-chocolate', cat: 'croffle', name: 'Croffle Chocolate', price: 8.9, flavour: 'chocolate', vessel: 'croffle',
      desc: 'Croffle with chocolate sauce.' },
    { id: 'croffle-pistachio', cat: 'croffle', name: 'Croffle Pistachio', price: 10.9, flavour: 'pistachio', vessel: 'croffle',
      desc: 'Croffle with pistachio cream.' },
    { id: 'croffle-ovomaltine', cat: 'croffle', name: 'Croffle Ovomaltine', price: 9.9, flavour: 'ovomaltine', vessel: 'croffle',
      desc: 'Croffle with crunchy Ovomaltine spread.' },
    { id: 'croffle-plain', cat: 'croffle', name: 'Croffle Plain', price: 6.9, flavour: 'plain', vessel: 'croffle',
      desc: 'Just the croffle: crisp outside, buttery layers inside.' },

    // Extras
    { id: 'ice-cream', cat: 'extras', name: 'Ice Cream', price: 4.9, flavour: 'vanilla', vessel: 'scoop',
      desc: 'A scoop of ice cream, good on a warm croffle.' },
    { id: 'cranberry', cat: 'extras', name: 'Cranberry Juice', price: 7.9, flavour: 'cranberry', vessel: 'glass',
      desc: 'Chilled cranberry juice.' }
  ];
  // Every price and description above is placeholder copy for the mockup.
  items.forEach(function (it) { it.priceSample = true; it.descSample = true; it.prep = brand.prep; });

  /* Colour palettes per flavour (Direction B illustrations + card tints) */
  var flavours = {
    americano: { liquid: '#3B1E10', top: '#8A5A33', tint: '#F3D9BC', ink: '#3B1E10' },
    latte: { liquid: '#E8CFAE', top: '#FFF6E8', tint: '#FFE6C4', ink: '#5B2D17' },
    cappuccino: { liquid: '#D9B48C', top: '#FFF8EE', tint: '#FCE3C6', ink: '#5B2D17' },
    mocha: { liquid: '#7A4127', top: '#F6E6D2', tint: '#E7B48F', ink: '#3F1D0E' },
    caramel: { liquid: '#E9A35A', top: '#FFF1DC', tint: '#FFC488', ink: '#5B2D17' },
    hazelnut: { liquid: '#B67B4E', top: '#F8E5CC', tint: '#EBC29C', ink: '#4A2414' },
    butterscotch: { liquid: '#F2C14E', top: '#FFF3D1', tint: '#FFE08A', ink: '#5B2D17' },
    vanilla: { liquid: '#F6E7C8', top: '#FFFBF1', tint: '#FFF0C9', ink: '#5B2D17' },
    toffee: { liquid: '#C98A4B', top: '#FBEBD6', tint: '#F2C595', ink: '#4A2414' },
    chocolate: { liquid: '#5E2F1C', top: '#E9CBB2', tint: '#D9A07C', ink: '#3F1D0E' },
    mango: { liquid: '#FFB52E', top: '#FFF0C2', tint: '#FFD55E', ink: '#5B2D17' },
    matcha: { liquid: '#7DB246', top: '#F1F7DF', tint: '#B9E07F', ink: '#1E4D16' },
    'matcha-strawberry': { liquid: '#7DB246', top: '#FFB3C4', tint: '#C9E8A0', ink: '#1E4D16', base: '#FF8FA8' },
    strawberry: { liquid: '#FF8FA8', top: '#FFE4EA', tint: '#FFB8C8', ink: '#6B1A2C' },
    pomegranate: { liquid: '#D6304F', top: '#FF8FA0', tint: '#FF9DAE', ink: '#5C0E1E' },
    biscoff: { liquid: '#C27A3E', top: '#FBEAD3', tint: '#EDB989', ink: '#4A2414' },
    cranberry: { liquid: '#B3123A', top: '#E8546F', tint: '#FF8FA3', ink: '#4D0717' },
    nutella: { liquid: '#5A2A17', top: '#7A3E22', tint: '#E3B48C', ink: '#3F1D0E' },
    pistachio: { liquid: '#9CC46B', top: '#CFE6A5', tint: '#CBE6A2', ink: '#2F4A12' },
    ovomaltine: { liquid: '#8C5A2F', top: '#C49A63', tint: '#E8C496', ink: '#3F1D0E' },
    plain: { liquid: '#F7E4B5', top: '#FFF7E2', tint: '#FFE7A8', ink: '#5B2D17' }
  };

  /* Weekday lines are Coffeur's own captions from their 2025 Facebook posts */
  var moments = [
    { id: 'monday-beginnings', label: 'Monday beginnings', line: 'Start clear. Brew courage. Make Monday yours.',
      img: IMG + 'mood-terrace.webp', pair: 'americano' },
    { id: 'monday-momentum', label: 'Monday momentum', line: 'Turn your first sip into momentum.',
      img: IMG + 'mood-sunrise.webp', pair: 'caramel-macchiato' },
    { id: 'friday-rhythm', label: 'Friday rhythm', line: 'Sip calmly. Move boldly. End the week well.',
      img: IMG + 'mood-rain.webp', pair: 'bottle-chocolate-signature' },
    { id: 'friday-focus', label: 'Friday focus', line: 'Finish with focus. Sip with purpose.',
      img: IMG + 'mood-marble.webp', pair: 'hazelnut-latte' }
  ];

  var reviews = [
    { quote: 'The caramel macchiato is my stop on the way to work. Made right every single time.', name: 'Aina', place: 'Kuala Lipis', sample: true },
    { quote: 'Croffle with Nutella and an iced mocha. That is my weekend sorted.', name: 'Hafiz', place: 'Petaling Jaya', sample: true },
    { quote: 'Friendly crew, quick service, and the bottles are perfect for the drive back to Lipis.', name: 'Mei Ling', place: 'Kuala Lumpur', sample: true }
  ];

  var crew = [
    { img: IMG + 'crew-1.webp', alt: 'Barista in a Coffeur cap leaning on the espresso machine, smiling' },
    { img: IMG + 'crew-2.webp', alt: 'Two baristas working the espresso machine together' },
    { img: IMG + 'crew-3.webp', alt: 'Barista pouring steamed milk into a Coffeur cup' },
    { img: IMG + 'crew-4.webp', alt: 'Barista in a green Coffeur apron at the counter' },
    { img: IMG + 'crew-5.webp', alt: 'Team member laughing and pointing up, pen in hand' }
  ];

  var posts = [
    { img: IMG + 'post-chocolate-signature.webp', alt: 'Chocolate Signature iced drink with chocolate splash' },
    { img: IMG + 'post-frappes.webp', alt: 'Caramel cookies crumble, premium matcha and mocha chip frappes' },
    { img: IMG + 'post-biscoff-frappe.webp', alt: 'Lotus Biscoff frappe poster: need a break? Take a frappe' },
    { img: IMG + 'post-latte.webp', alt: 'Iced latte on a bed of coffee beans' },
    { img: IMG + 'post-carrier.webp', alt: 'Four Coffeur drinks in a carrier: matcha, mocha, strawberry and more' },
    { img: IMG + 'post-americano.webp', alt: 'Iced Americano poster' },
    { img: IMG + 'post-buttercream-latte.webp', alt: 'Buttercream latte on a marble counter' },
    { img: IMG + 'post-cappuccino.webp', alt: 'Cappuccino poster with three iced cappuccinos' },
    { img: IMG + 'post-drinks-trio.webp', alt: 'Avocado coffee, creamy iced latte and iced Americano' },
    { img: IMG + 'post-biscoff-duo.webp', alt: 'Two Lotus Biscoff frappes on a wooden table' }
  ];

  var byId = {};
  items.forEach(function (it) { byId[it.id] = it; });

  return {
    brand: brand,
    services: services,
    outlets: outlets,
    categories: categories,
    items: items,
    flavours: flavours,
    moments: moments,
    reviews: reviews,
    crew: crew,
    posts: posts,
    item: function (id) { return byId[id]; },
    inCategory: function (cat) { return items.filter(function (it) { return it.cat === cat; }); },
    price: function (n) { return 'RM ' + n.toFixed(2); }
  };
})();
