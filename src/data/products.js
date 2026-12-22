// ==============================================================
// SAMPLE CATALOG — NEELKANTH VASTRALAYA
// Replace or add products here. Each item uses one simple object.
// ==============================================================

export const CATEGORIES = [
  { id: 'all', label: 'All Collections' },
  { id: 'sarees', label: 'Sarees' },
  { id: 'unstitched', label: 'Unstitched Suits' },
  { id: 'stitched', label: 'Stitched Suits' },
];

export const OCCASIONS = ['All', 'Daily Wear', 'Office Wear', 'Festive', 'Wedding & Bridal'];

export const FABRICS = ['All', 'Banarasi Silk', 'Organza', 'Chanderi', 'Cotton', 'Silk Blend'];

export const PRICE_BUCKETS = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1500 },
  { id: '1500-3000', label: '₹1,500 – ₹3,000', min: 1500, max: 3000 },
  { id: 'above-3000', label: 'Premium ₹3,000+', min: 3000, max: Infinity },
];

export const PRODUCTS = [
  {
    sku: 'NV-SAR-001',
    name: 'Royal Maroon Zari Banarasi Silk Saree',
    category: 'sarees',
    categoryLabel: 'Saree',
    fabric: 'Banarasi Silk',
    occasion: 'Wedding & Bridal',
    color: 'Maroon & Gold',
    price: 3899,
    mrp: 5200,
    badge: 'Bestseller',
    inStock: true,
    image: './images/saree-banarasi.jpg',
    description:
      'Rich deep maroon Banarasi silk saree woven with intricate antique gold zari pallu and temple border. Hand-checked at our offline store for flawless drape and bridal lustre.',
    specs: {
      Length: '5.5 m Saree + 0.8 m Unstitched Blouse Piece',
      Fabric: 'Banarasi Silk Blend with Zari Weave',
      Work: 'Traditional Zari Brocade & Rich Pallu',
      Care: 'Dry Clean Only',
    },
    sizes: ['Free Size'],
    videoCallEligible: true,
  },
  {
    sku: 'NV-SAR-002',
    name: 'Blush Floral Organza Festive Saree',
    category: 'sarees',
    categoryLabel: 'Saree',
    fabric: 'Organza',
    occasion: 'Festive',
    color: 'Blush Pink',
    price: 2199,
    mrp: 2999,
    badge: 'New Arrival',
    inStock: true,
    image: './images/saree-organza.jpg',
    description:
      'Feather-light pastel blush organza saree finished with delicate floral motifs and a fine gold zari edge. Ideal for daytime functions, haldi-mehendi, and gifting.',
    specs: {
      Length: '5.5 m Saree + 0.8 m Matching Blouse Piece',
      Fabric: 'Soft Glass Organza',
      Work: 'Subtle Floral & Scalloped Gold Border',
      Care: 'Dry Clean Recommended',
    },
    sizes: ['Free Size'],
    videoCallEligible: false,
  },
  {
    sku: 'NV-UNS-001',
    name: 'Mustard Gold Chanderi Embroidered Suit Set',
    category: 'unstitched',
    categoryLabel: 'Unstitched Suit',
    fabric: 'Chanderi',
    occasion: 'Festive',
    color: 'Mustard & Ivory',
    price: 1899,
    mrp: 2599,
    badge: 'Trending',
    inStock: true,
    image: './images/suit-unstitched.jpg',
    description:
      'Three-piece unstitched Chanderi ladies suit material featuring delicate neckline embroidery, comfortable matching bottom fabric, and a sheer scalloped dupatta.',
    specs: {
      Top: '2.5 m Embroidered Chanderi Kurta Fabric',
      Bottom: '2.5 m Solid Shantoon / Cotton Blend',
      Dupatta: '2.25 m Sheer Scalloped Organza Dupatta',
      Care: 'Gentle Dry Clean / First Wash Cold',
    },
    sizes: ['Unstitched (Free Size)'],
    videoCallEligible: false,
  },
  {
    sku: 'NV-STI-001',
    name: 'Neelkanth Teal Embroidered Ready-to-Wear Suit',
    category: 'stitched',
    categoryLabel: 'Stitched Suit',
    fabric: 'Silk Blend',
    occasion: 'Festive',
    color: 'Peacock Teal',
    price: 2799,
    mrp: 3699,
    badge: 'Signature Pick',
    inStock: true,
    image: './images/suit-stitched.jpg',
    description:
      'Our signature royal peacock teal straight-cut stitched suit crafted with fine antique zari embroidery and paired with a breezy organza dupatta. Ready to wear straight out of the parcel.',
    specs: {
      Set: '3-Piece Stitched Kurta + Pant + Organza Dupatta',
      Fabric: 'Soft Silk Blend with Cotton Lining',
      Fit: 'Straight Cut • 45 in Kurta Length',
      Care: 'Dry Clean Only',
    },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    videoCallEligible: true,
  },
  {
    sku: 'NV-STI-002',
    name: 'Sage & Ivory Block Print Cotton Suit Set',
    category: 'stitched',
    categoryLabel: 'Stitched Suit',
    fabric: 'Cotton',
    occasion: 'Daily Wear',
    color: 'Ivory & Sage',
    price: 1299,
    mrp: 1799,
    badge: 'Under ₹1,500',
    inStock: true,
    image: './images/suit-cotton.jpg',
    description:
      'Breathable pure cotton handblock-printed kurta set paired with an airy mulmul dupatta. Designed for all-day summer comfort at home, office, or casual outings.',
    specs: {
      Set: '3-Piece Stitched Kurta + Straight Pant + Mulmul Dupatta',
      Fabric: '100% Combed Cotton',
      Fit: 'Relaxed Comfort Fit • Pockets Included',
      Care: 'Gentle Hand Wash Separately',
    },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    videoCallEligible: false,
  },
  {
    sku: 'NV-UNS-002',
    name: 'Ivory Sage Handblock Unstitched Cotton Material',
    category: 'unstitched',
    categoryLabel: 'Unstitched Suit',
    fabric: 'Cotton',
    occasion: 'Office Wear',
    color: 'Sage Green',
    price: 1099,
    mrp: 1499,
    badge: 'Value Pick',
    inStock: true,
    image: './images/suit-cotton.jpg',
    description:
      'Tailor it your way—crisp cotton unstitched suit set with ethnic botanical block print and soft full-length mulmul dupatta.',
    specs: {
      Top: '2.5 m Printed Pure Cotton Fabric',
      Bottom: '2.5 m Matching Solid Cotton',
      Dupatta: '2.25 m Printed Mulmul Cotton',
      Care: 'Gentle Cold Wash',
    },
    sizes: ['Unstitched (Free Size)'],
    videoCallEligible: false,
  },
  {
    sku: 'NV-SAR-003',
    name: 'Peacock Blue Zari Border Celebration Saree',
    category: 'sarees',
    categoryLabel: 'Saree',
    fabric: 'Banarasi Silk',
    occasion: 'Festive',
    color: 'Peacock Blue',
    price: 3299,
    mrp: 4499,
    badge: 'Limited Stock',
    inStock: true,
    image: './images/hero-banner.jpg',
    description:
      'Statement Neelkanth peacock blue silk saree highlighted by gleaming antique gold zari borders—effortless elegance for weddings, receptions, and festive pujas.',
    specs: {
      Length: '5.5 m Saree + 0.8 m Matching Blouse Piece',
      Fabric: 'Rich Silk Blend with Zari Pallu',
      Work: 'Classic Woven Border & Tassel Finish',
      Care: 'Dry Clean Only',
    },
    sizes: ['Free Size'],
    videoCallEligible: true,
  },
  {
    sku: 'NV-STI-003',
    name: 'Festive Mustard Chanderi Ready Suit Set',
    category: 'stitched',
    categoryLabel: 'Stitched Suit',
    fabric: 'Chanderi',
    occasion: 'Office Wear',
    color: 'Mustard Gold',
    price: 2299,
    mrp: 3100,
    badge: 'New Arrival',
    inStock: true,
    image: './images/suit-unstitched.jpg',
    description:
      'Graceful stitched Chanderi suit set tailored with neat finishing, breathable inner lining, and a lightweight dupatta—easy to dress up or down.',
    specs: {
      Set: '3-Piece Stitched Kurta + Bottom + Dupatta',
      Fabric: 'Chanderi Blend with Cotton Lining',
      Fit: 'Straight Tailored Fit',
      Care: 'Dry Clean Recommended',
    },
    sizes: ['M', 'L', 'XL', 'XXL'],
    videoCallEligible: false,
  },
];

export const INSTAGRAM_REELS = [
  {
    id: 'reel-1',
    title: 'Just Unpacked: Bridal Banarasi Edit',
    subtitle: 'Starting ₹3,299 • DM or tap to shop',
    image: './images/saree-banarasi.jpg',
    sku: 'NV-SAR-001',
  },
  {
    id: 'reel-2',
    title: 'Signature Peacock Teal Suit Look',
    subtitle: 'Ready-to-wear S to XXL',
    image: './images/suit-stitched.jpg',
    sku: 'NV-STI-001',
  },
  {
    id: 'reel-3',
    title: 'Pastel Organza Drape Check',
    subtitle: 'Daylight color • Lightweight',
    image: './images/saree-organza.jpg',
    sku: 'NV-SAR-002',
  },
  {
    id: 'reel-4',
    title: 'Under ₹1,500 Pure Cotton Sets',
    subtitle: 'Daily & office favourites',
    image: './images/suit-cotton.jpg',
    sku: 'NV-STI-002',
  },
];

export const SIZE_CHART = [
  { size: 'S', bust: '36 in', waist: '32 in', hip: '38 in', length: '44 in' },
  { size: 'M', bust: '38 in', waist: '34 in', hip: '40 in', length: '45 in' },
  { size: 'L', bust: '40 in', waist: '36 in', hip: '42 in', length: '45 in' },
  { size: 'XL', bust: '42 in', waist: '38 in', hip: '44 in', length: '46 in' },
  { size: 'XXL', bust: '44 in', waist: '40 in', hip: '46 in', length: '46 in' },
];
