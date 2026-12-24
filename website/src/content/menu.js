/**
 * Café menu (brief 05): coffee, non-coffee, frappe, croffle and cone ice cream.
 * Photos are Coffeur's own menu photography (Drive: 03 - Menu & Outlet Photos / Cafe Menu Product).
 * `file` is the source path inside that folder; the asset script turns it into `img/menu/<id>-*.webp`.
 * No prices: they vary by outlet and are not part of the approved content.
 */
export const menuCategories = [
  {
    id: 'coffee',
    name: 'Coffee',
    blurb: 'Espresso-based signatures and customer favourites, from a clean Americano to our own Coffeur Latte.'
  },
  {
    id: 'non-coffee',
    name: 'Non-coffee',
    blurb: 'Chocolate, matcha, teas and sparkling refreshers, made for every mood and moment.'
  },
  {
    id: 'frappe',
    name: 'Frappe',
    blurb: 'Ice-blended favourites with generous toppings, with or without coffee.'
  },
  {
    id: 'croffle',
    name: 'Croffle',
    blurb: 'Buttery croissant dough pressed crisp in a waffle iron, finished with your favourite topping.'
  },
  {
    id: 'ice-cream',
    name: 'Cone Ice Cream',
    blurb: 'Soft-serve swirled high in a crisp cone, the easy treat with any drink.'
  }
];

const coffee = [
  ['americano', 'Americano', '01. Americano.png'],
  ['cappuccino', 'Cappuccino', '02. Capucino.png'],
  ['hazelnut-latte', 'Hazelnut Latte', '03. Hazelnut Latte.png'],
  ['coconut-milk-latte', 'Coconut Milk Latte', '04. Coconut Milk Latte.png'],
  ['coconut-spanish-latte', 'Coconut Spanish Latte', '05.  Coconut Spanish Latte.jpeg'],
  ['buttercream-latte', 'Buttercream Latte', '06. Buttercream Latte.png'],
  ['mocha-latte', 'Mocha Latte', '07.  Mocha Latte.jpeg'],
  ['coffeur-latte', 'Coffeur Latte', '08.  Coffeur Latte.jpeg', { signature: true }],
  ['avocado-latte', 'Avocado Latte', '09.  Avocado Latte.jpeg'],
  ['caramel-macchiato', 'Caramel Macchiato', '10. Caramel Machiato.png'],
  ['latte', 'Latte', '11. Latte.png'],
  ['spanish-latte', 'Spanish Latte', '12. Spanish Latte.jpeg'],
  ['oatmilk-latte', 'Oat Milk Latte', '13. Oatmilk Latte.png'],
  ['oatmilk-spanish-latte', 'Oat Milk Spanish Latte', '14. Oatmilk Spanish Latte.png'],
  ['pistachio-chocolate-latte', 'Pistachio Chocolate Latte', '15. Pistachio Chocolate Latte.png'],
  ['iced-mocha-strawberry', 'Iced Mocha Strawberry', '16. Iced Mocha Strawberry.png']
].map(([id, name, file, extra]) => ({ id, name, cat: 'coffee', file: `01. Coffee/${file}`, ...extra }));

const nonCoffee = [
  ['strawberry-lemonade-sparkling', 'Iced Strawberry Lemonade Sparkling', '01. Iced Strawberry Lemonade Sparkling .png'],
  ['iced-lemonade', 'Iced Lemonade', '02. Iced Lemonade.png'],
  ['passion-fruit-sparkling', 'Iced Passion Fruit Sparkling', '03. Iced Passion Fruit Sparkling.png'],
  ['mojito-ocean-blue', 'Iced Mojito Ocean Blue', '04. Iced Mojito Ocean Blue.png'],
  ['grass-jelly-brown-sugar', 'Iced Grass Jelly Brown Sugar', '05.Iced Grass Jelly Brown Sugar .png'],
  ['chocolate', 'Chocolate', '06. Chocolate.png'],
  ['double-chocolate', 'Double Chocolate', '07. Double Chocolate.png'],
  ['french-vanilla-chocolate', 'French Vanilla Chocolate', '08. French Vanilla Chocolate.png'],
  ['nutella-chocolate', 'Iced Nutella Chocolate', '09. Iced Nutella Chocolate.png'],
  ['strawberry-chocolate', 'Iced Strawberry Chocolate', '10. Iced Strawberry Chocolate.png'],
  ['cookies-chocolate', 'Iced Cookies Chocolate', '11. Iced Cookies Chocolate.png'],
  ['strawberry', 'Strawberry', '12. Strawberry.png'],
  ['matcha', 'Matcha', '13. Matcha.png'],
  ['matcha-strawberry', 'Matcha Strawberry', '14. Matcha Strawberry.png'],
  ['matcha-brown-sugar', 'Iced Matcha Brown Sugar', '15. Iced Matcha Brown Sugar.png'],
  ['brown-sugar-tea', 'Signature Brown Sugar Tea', '16. Signature Brown Sugar Tea.png', { signature: true }],
  ['roselle-tea', 'Roselle Tea', '17. Roselle Tea.png'],
  ['pomegranate', 'Pomegranate', '18. Pomegranate.png']
].map(([id, name, file, extra]) => ({ id, name, cat: 'non-coffee', file: `02. Non Coffee/${file}`, ...extra }));

const frappe = [
  ['strawberry-cheesecake-frappe', 'Strawberry Cheesecake Frappe', '01. Strawberry Cheesecake Frappe (Non Coffee).png', false],
  ['avocado-frappe', 'Avocado Frappe', '02. Avocado Frappe (Non Coffee).png', false],
  ['pistachio-frappe', 'Pistachio Frappe', '03. Pistachio Frappe (Non Coffee).png', false],
  ['mocha-chip-frappe', 'Mocha Chip Frappe', '04. Mocha Chip (Coffee).png', true],
  ['lotus-biscoff-frappe', 'Lotus Biscoff Frappe', '05. Lotus Biscoff (Coffee).png', true],
  ['caramel-cookie-crumble-frappe', 'Caramel Cookie Crumble Frappe', '06. Caramel Cookie Crumble (Coffee).png', true],
  ['chocolate-chip-frappe', 'Chocolate Chip Frappe', '07. Chocolate Chip Frappe (Coffee).png', true]
].map(([id, name, file, hasCoffee]) => ({
  id,
  name,
  cat: 'frappe',
  file: `03. Frappe/${file}`,
  tag: hasCoffee ? 'With coffee' : 'Coffee-free'
}));

const croffle = [
  ['croffle-plain', 'Plain Croffle', '01. Croffle Plain.jpeg'],
  ['croffle-caramel-cookies', 'Caramel & Cookies Crumble Croffle', '02. Caramel + Cookies Crumble.jpeg'],
  ['croffle-dark-mocha', 'Dark Mocha Croffle', '03. Dark Mocha.jpeg'],
  ['croffle-biscoff', 'Biscoff Croffle', '04. Biscoff.jpeg'],
  ['croffle-hazelnut', 'Hazelnut Spread Croffle', '05. Hazelnut Spread.jpeg'],
  ['croffle-pistachio', 'Pistachio Croffle', '06. Pistachio.jpeg']
].map(([id, name, file]) => ({ id, name, cat: 'croffle', file: `05. Croffle  - Aryzta/${file}` }));

/* Stock photo (Pexels 1739347) until Coffeur has a photo of its own cone; brief 05 allows supplied imagery for ice cream. */
const iceCream = [
  {
    id: 'soft-serve-cone',
    name: 'Soft-serve Cone',
    cat: 'ice-cream',
    file: null,
    img: 'menu/cone-ice-cream',
    placeholder: 'Ice cream flavours and photo to be confirmed by Coffeur (stock photo, shown with nuts)'
  }
];

export const menuItems = [...coffee, ...nonCoffee, ...frappe, ...croffle, ...iceCream].map((item) => ({
  img: `menu/${item.id}`,
  ...item
}));
