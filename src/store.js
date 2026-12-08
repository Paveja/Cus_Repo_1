export const products = [
  { id: 'velocity-one', name: 'Velocity One', category: 'Running', color: 'Crimson / Team Red', price: 145, badge: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=85&fit=crop', description: 'An everyday runner with energy to spare. Light on your feet, big on possibility.' },
  { id: 'everyday-court', name: 'Everyday Court', category: 'Lifestyle', color: 'Sail / Warm Sand', price: 110, badge: 'BEST SELLER', image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=85&fit=crop', description: 'Your all-day, go-anywhere staple. Classic shape, fresh perspective.' },
  { id: 'form-runner', name: 'Form Runner', category: 'Running', color: 'Bone / Cloud White', price: 160, badge: '', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=85&fit=crop', description: 'A smooth ride built for the long way around and the short way home.' },
  { id: 'street-motion', name: 'Street Motion', category: 'Lifestyle', color: 'White / Soft Grey', price: 125, badge: 'JUST DROPPED', image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&q=85&fit=crop', description: 'The comfortable choice that never blends in. Made for every kind of day.' },
  { id: 'tempo-shift', name: 'Tempo Shift', category: 'Training', color: 'Sand / Shadow', price: 135, badge: '', image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=85&fit=crop', description: 'Stay grounded when your workout takes off. Stability meets momentum.' },
  { id: 'daybreak-low', name: 'Daybreak Low', category: 'Lifestyle', color: 'Cream / Onyx', price: 105, badge: '', image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&q=85&fit=crop', description: 'Easy from morning to wherever. A clean everyday essential.' },
  { id: 'pace-setter', name: 'Pace Setter', category: 'Running', color: 'White / Electric', price: 150, badge: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=85&fit=crop', description: 'Find your rhythm, then rewrite it. Designed for movement without limits.' },
  { id: 'core-flex', name: 'Core Flex', category: 'Training', color: 'Charcoal / White', price: 120, badge: '', image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=85&fit=crop', description: 'Versatile support for every rep, step, stretch and start.' }
];

export const sizes = ['6', '7', '8', '9', '10', '11', '12', '13'];
export const formatPrice = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

export function filterProducts(items, category = 'All', query = '') {
  const search = query.trim().toLocaleLowerCase();
  return items.filter((item) => (category === 'All' || item.category === category) &&
    `${item.name} ${item.category} ${item.color}`.toLocaleLowerCase().includes(search));
}

export function normalizeBag(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && products.some((product) => product.id === item.id) && sizes.includes(item.size) && Number.isSafeInteger(item.quantity) && item.quantity > 0)
    .map((item) => ({ id: item.id, size: item.size, quantity: item.quantity }));
}

export function addItem(bag, id, size) {
  if (!products.some((product) => product.id === id) || !sizes.includes(size)) return bag;
  const existing = bag.find((item) => item.id === id && item.size === size);
  return existing
    ? bag.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item)
    : [...bag, { id, size, quantity: 1 }];
}

export function changeQuantity(bag, id, size, difference) {
  return bag.map((item) => item.id === id && item.size === size ? { ...item, quantity: item.quantity + difference } : item)
    .filter((item) => item.quantity > 0);
}

export function removeItem(bag, id, size) {
  return bag.filter((item) => !(item.id === id && item.size === size));
}

export function bagSummary(bag) {
  return bag.reduce((summary, item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    if (product) {
      summary.count += item.quantity;
      summary.subtotal += product.price * item.quantity;
    }
    return summary;
  }, { count: 0, subtotal: 0 });
}
