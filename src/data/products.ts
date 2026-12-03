export type PersonalizationField = 'name' | 'initials' | 'date' | 'photo' | 'message'

export type Product = {
  id: string
  name: string
  category: 'Jewellery' | 'Keychains' | 'Photo Gifts' | 'Occasion Gifts'
  occasion: string[]
  price: number
  originalPrice?: number
  rating: number
  reviews: number
  image: string
  tag?: string
  description: string
  material: string
  personalization: PersonalizationField[]
  colors: string[]
}

const images = {
  necklace: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85',
  hands: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85',
  earrings: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=85',
  bracelet: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85',
  keychain: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=85',
  gift: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=85',
  mug: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85',
  frame: 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=900&q=85',
  rings: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85',
  packaging: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=85',
}

export const products: Product[] = [
  { id: 'name-necklace', name: 'The Signature Name Necklace', category: 'Jewellery', occasion: ['Birthday', 'Just Because'], price: 899, originalPrice: 1299, rating: 4.9, reviews: 124, image: images.necklace, tag: 'Bestseller', description: 'A delicate keepsake made with your name in a flowing, timeless script.', material: '18k gold plated stainless steel', personalization: ['name'], colors: ['Gold', 'Silver', 'Rose gold'] },
  { id: 'birthstone-pendant', name: 'Tiny Birthstone Pendant', category: 'Jewellery', occasion: ['Birthday', 'Friendship'], price: 749, originalPrice: 999, rating: 4.8, reviews: 86, image: images.earrings, tag: 'New', description: 'A tiny glimmer of colour, chosen to celebrate their special month.', material: '925 sterling silver', personalization: ['name'], colors: ['Silver', 'Gold'] },
  { id: 'couple-bracelet', name: 'Always Linked Couple Bracelets', category: 'Jewellery', occasion: ['Anniversary', 'Couples'], price: 1199, originalPrice: 1599, rating: 4.9, reviews: 203, image: images.bracelet, tag: 'Loved', description: 'A matching pair for two people who make ordinary days feel special.', material: '316L stainless steel', personalization: ['initials', 'date'], colors: ['Black', 'Gold'] },
  { id: 'engraved-ring', name: 'Inside Out Engraved Ring', category: 'Jewellery', occasion: ['Anniversary', 'Friendship'], price: 999, rating: 4.7, reviews: 64, image: images.rings, description: 'A quiet little secret, engraved just for the two of you.', material: 'Sterling silver', personalization: ['message'], colors: ['Silver', 'Gold'] },
  { id: 'initial-keychain', name: 'Little Letter Keychain', category: 'Keychains', occasion: ['Birthday', 'Friendship'], price: 399, originalPrice: 549, rating: 4.8, reviews: 97, image: images.keychain, tag: 'Under ₹499', description: 'A pocket-sized reminder of someone who is always with you.', material: 'Polished acrylic', personalization: ['initials'], colors: ['Blush', 'Sage', 'Butter'] },
  { id: 'photo-keychain', name: 'Pocket Memory Photo Keychain', category: 'Keychains', occasion: ['Couples', 'Just Because'], price: 449, rating: 4.9, reviews: 71, image: images.keychain, description: 'Carry your favourite moment wherever the day takes you.', material: 'Clear acrylic', personalization: ['photo', 'date'], colors: ['Clear'] },
  { id: 'message-keychain', name: 'Say It With A Keychain', category: 'Keychains', occasion: ['Friendship', 'Just Because'], price: 349, rating: 4.8, reviews: 55, image: images.keychain, tag: 'Easy gift', description: 'A small engraved message for a feeling that deserves to travel.', material: 'Brushed metal', personalization: ['message'], colors: ['Silver', 'Gold'] },
  { id: 'photo-mug', name: 'Your Morning, Framed', category: 'Photo Gifts', occasion: ['Birthday', 'Couples'], price: 499, originalPrice: 699, rating: 4.7, reviews: 142, image: images.mug, tag: 'Under ₹499', description: 'Their favourite face, their favourite mug, their favourite morning ritual.', material: 'Ceramic, 330ml', personalization: ['photo', 'message'], colors: ['White'] },
  { id: 'polaroid-set', name: 'A Little Story Photo Set', category: 'Photo Gifts', occasion: ['Friendship', 'Wedding'], price: 599, rating: 4.9, reviews: 112, image: images.frame, description: 'Ten moments, printed like tiny chapters of your favourite story.', material: 'Archival matte paper', personalization: ['photo', 'message'], colors: ['Ivory'] },
  { id: 'led-frame', name: 'Glow With Me LED Frame', category: 'Photo Gifts', occasion: ['Anniversary', 'Wedding'], price: 1299, originalPrice: 1699, rating: 4.9, reviews: 48, image: images.frame, tag: 'Gift favourite', description: 'A warm little glow for the memory you never want to put away.', material: 'Acrylic and wood', personalization: ['photo', 'message'], colors: ['Oak', 'Walnut'] },
  { id: 'memory-box', name: 'The Memory Keeper Box', category: 'Photo Gifts', occasion: ['Wedding', 'Anniversary'], price: 899, rating: 4.8, reviews: 39, image: images.gift, description: 'A keepsake box for letters, photographs, and the little things that matter.', material: 'Bamboo wood', personalization: ['name', 'date'], colors: ['Natural'] },
  { id: 'birthday-box', name: 'The Birthday Ritual Box', category: 'Occasion Gifts', occasion: ['Birthday'], price: 1499, originalPrice: 1899, rating: 4.9, reviews: 88, image: images.packaging, tag: 'Best gift', description: 'A thoughtful bundle of little joys, wrapped and ready to make a day.', material: 'Curated gift set', personalization: ['name', 'message'], colors: ['Blush'] },
  { id: 'bridesmaid-box', name: 'Will You Be My Bridesmaid?', category: 'Occasion Gifts', occasion: ['Wedding'], price: 1099, rating: 4.9, reviews: 31, image: images.gift, description: 'A beautiful beginning to the sweetest wedding-day story.', material: 'Curated gift set', personalization: ['name', 'message'], colors: ['Blush', 'Sage'] },
  { id: 'friendship-box', name: 'For My Favourite Human', category: 'Occasion Gifts', occasion: ['Friendship'], price: 799, originalPrice: 999, rating: 4.8, reviews: 77, image: images.packaging, tag: 'Under ₹999', description: 'A little box of appreciation for the person who gets you.', material: 'Curated gift set', personalization: ['name', 'message'], colors: ['Butter', 'Blush'] },
  { id: 'couple-gift', name: 'Our Chapter One Gift Set', category: 'Occasion Gifts', occasion: ['Couples', 'Anniversary'], price: 1599, originalPrice: 2099, rating: 4.9, reviews: 52, image: images.hands, tag: 'Couple favourite', description: 'A considered collection for two people writing something beautiful together.', material: 'Curated gift set', personalization: ['name', 'date', 'message'], colors: ['Ivory'] },
  { id: 'silver-initial', name: 'The Initial Drop Earrings', category: 'Jewellery', occasion: ['Birthday', 'Just Because'], price: 699, rating: 4.7, reviews: 46, image: images.earrings, description: 'Tiny initials with a just-right amount of everyday sparkle.', material: '925 sterling silver', personalization: ['initials'], colors: ['Silver', 'Gold'] },
  { id: 'name-bracelet', name: 'The Soft Script Bracelet', category: 'Jewellery', occasion: ['Birthday', 'Friendship'], price: 849, originalPrice: 1199, rating: 4.8, reviews: 91, image: images.bracelet, tag: 'Bestseller', description: 'A softly curved name bracelet designed to live in your everyday.', material: '18k gold plated brass', personalization: ['name'], colors: ['Gold', 'Silver'] },
  { id: 'photo-card', name: 'A Note To Keep Photo Card', category: 'Photo Gifts', occasion: ['Just Because', 'Friendship'], price: 249, rating: 4.9, reviews: 118, image: images.frame, tag: 'Little joy', description: 'A printed photo and your words, made to be kept close.', material: 'Textured cotton paper', personalization: ['photo', 'message'], colors: ['Ivory'] },
]

export const categories = [
  { title: 'Jewellery', subtitle: 'Made to be yours', image: images.necklace, count: '08 pieces' },
  { title: 'Personalized Keychains', subtitle: 'Tiny, thoughtful tokens', image: images.keychain, count: '03 pieces' },
  { title: 'Photo Gifts', subtitle: 'Memories, made tangible', image: images.frame, count: '05 pieces' },
  { title: 'Gifts for Couples', subtitle: 'For your favourite person', image: images.hands, count: '04 pieces' },
  { title: 'Gifts Under ₹499', subtitle: 'Little joys, easy gifting', image: images.mug, count: '04 pieces' },
  { title: 'Bestsellers', subtitle: 'Loved by our community', image: images.packaging, count: '06 pieces' },
]

export const occasions = [
  { title: 'Birthday', image: images.gift, note: 'Make their day glow' },
  { title: 'Anniversary', image: images.hands, note: 'Celebrate your story' },
  { title: "Valentine's Day", image: images.necklace, note: 'Love, in little details' },
  { title: 'Wedding', image: images.packaging, note: 'For the beautiful yes' },
  { title: 'Friendship', image: images.keychain, note: 'For your constant' },
  { title: 'Just Because', image: images.frame, note: 'The sweetest reason' },
]
