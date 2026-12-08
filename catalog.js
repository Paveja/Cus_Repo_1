export const watches = [
  {
    id: 'datejust', name: 'Datejust', family: 'The classic collection', category: 'classic',
    subtitle: 'Elegance, every day', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85&fit=crop',
    alt: 'Elegant watch with a light dial on a neutral background',
    description: 'An expression of effortless elegance, imagined for the everyday moments that become lasting memories.',
    case: 'Refined silhouette', dial: 'Light dial', character: 'Enduring elegance'
  },
  {
    id: 'submariner', name: 'Submariner', family: 'The professional collection', category: 'professional',
    subtitle: 'Beyond the horizon', image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=900&q=85&fit=crop',
    alt: 'Dark-toned wristwatch photographed in dramatic light',
    description: 'A bold companion for the curious at heart, inspired by an enduring spirit of exploration.',
    case: 'Sport silhouette', dial: 'Dark dial', character: 'Adventure ready'
  },
  {
    id: 'day-date', name: 'Day-Date', family: 'The classic collection', category: 'classic',
    subtitle: 'A mark of distinction', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900&q=85&fit=crop',
    alt: 'Classic wristwatch photographed against a warm surface',
    description: 'A quietly confident interpretation of timeless style, created to celebrate the moments worth remembering.',
    case: 'Classic silhouette', dial: 'Warm dial', character: 'Quiet confidence'
  },
  {
    id: 'explorer', name: 'Explorer', family: 'The professional collection', category: 'professional',
    subtitle: 'The path is yours', image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=900&q=85&fit=crop',
    alt: 'Minimal wristwatch with a dark face',
    description: 'Inspired by a life in motion and the belief that every new direction begins with a single moment.',
    case: 'Versatile silhouette', dial: 'Dark dial', character: 'The open road'
  }
];

export function filterWatches(items, filter, savedIds = []) {
  if (filter === 'saved') return items.filter(item => savedIds.includes(item.id));
  if (filter === 'all') return items;
  return items.filter(item => item.category === filter);
}

export function toggleSaved(savedIds, id) {
  return savedIds.includes(id) ? savedIds.filter(savedId => savedId !== id) : [...savedIds, id];
}

export function parseSaved(value, validIds = watches.map(watch => watch.id)) {
  try {
    const parsed = JSON.parse(value ?? '[]');
    return Array.isArray(parsed) ? [...new Set(parsed.filter(id => typeof id === 'string' && validIds.includes(id)))] : [];
  } catch {
    return [];
  }
}
