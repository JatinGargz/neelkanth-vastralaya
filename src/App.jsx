import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  MapPin,
  MessageCircle,
  PhoneCall,
  Play,
  Plus,
  Minus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  Video,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from './data/storeConfig.js';
import { NeelkanthLogo, OrnamentDivider } from './components/BrandMarks.jsx';
import { AiCallAgent } from './components/AiCallAgent.jsx';
import {
  CATEGORIES,
  FABRICS,
  INSTAGRAM_REELS,
  OCCASIONS,
  PRICE_BUCKETS,
  PRODUCTS,
  SIZE_CHART,
} from './data/products.js';

const formatINR = (num) => `₹${Number(num).toLocaleString('en-IN')}`;

const calcOff = (price, mrp) =>
  mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

const buildWhatsAppUrl = (message) =>
  `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const POLICY_DOCS = {
  shipping: {
    title: 'Shipping & Delivery Policy',
    body: [
      `Orders confirmed before ${STORE_CONFIG.dispatchCutoff} (IST) are packed and dispatched the same working day from our offline store.`,
      `Standard shipping is ${formatINR(STORE_CONFIG.standardShippingFee)} — FREE on orders above ${formatINR(STORE_CONFIG.freeShippingThreshold)}.`,
      'Estimated delivery: 2–4 working days for metro/major cities and 4–7 working days for other Indian pincodes.',
      'Every parcel is quality-checked for stains, weave/embroidery, and blouse/dupatta inclusions before dispatch.',
    ],
  },
  returns: {
    title: 'Return, Exchange & Refund Policy',
    body: [
      'A continuous, unedited parcel opening video from the sealed outer bag is mandatory for any damaged, defective, or wrong-item claim.',
      'Ready-to-wear stitched suits are eligible for size exchange within 5 days of delivery (unused, unwashed, original tags intact).',
      'Unstitched suit cut-pieces, custom-altered outfits, and sarees with fall/pico done are not eligible for return except for manufacturing defects.',
      'Approved refunds/store credits are processed within 5–7 working days to your original UPI/bank mode.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      `We collect only the details needed to fulfill your order (name, phone/WhatsApp number, shipping address, and GST billing details if requested).`,
      'We never sell or rent your personal information to third parties.',
      'Order confirmations and tracking links are shared via WhatsApp or email directly from Neelkanth Vastralaya.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All prices displayed on this website are in Indian Rupees (INR) and inclusive of applicable GST.',
      'Slight color variations (5–10%) may occur between photos and actual fabric due to natural lighting and mobile screen displays.',
      'Since many ethnic designs are stocked in limited boutique quantities, order confirmation happens once stock is verified at our store.',
      `Grievance Officer: ${STORE_CONFIG.grievanceOfficer} • ${STORE_CONFIG.email} • ${STORE_CONFIG.displayPhone}`,
    ],
  },
};

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const [selectedFabric, setSelectedFabric] = useState('All');
  const [selectedPriceId, setSelectedPriceId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [activeProduct, setActiveProduct] = useState(null);
  const [activeSize, setActiveSize] = useState('');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState(null);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    city: '',
    pincode: '',
    address: '',
    paymentPref: 'UPI / Prepaid (Extra 5% Off)',
  });

  const [activePolicy, setActivePolicy] = useState(null);
  const [toast, setToast] = useState('');
  const [scrollPct, setScrollPct] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);
  const [aiCallOpen, setAiCallOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 1250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setIsScrolled(top > 28);
      setScrollPct(docHeight > 0 ? Math.min(100, (top / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const filteredProducts = useMemo(() => {
    const bucket = PRICE_BUCKETS.find((b) => b.id === selectedPriceId) || PRICE_BUCKETS[0];
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedOccasion !== 'All' && p.occasion !== selectedOccasion) return false;
      if (selectedFabric !== 'All' && p.fabric !== selectedFabric) return false;
      if (p.price < bucket.min || p.price > bucket.max) return false;
      if (
        q &&
        !`${p.name} ${p.sku} ${p.fabric} ${p.occasion} ${p.color} ${p.categoryLabel}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [selectedCategory, selectedOccasion, selectedFabric, selectedPriceId, searchQuery, sortBy]);

  const jumpToCatalog = (categoryId = 'all', priceId = 'all') => {
    setSelectedCategory(categoryId);
    setSelectedPriceId(priceId);
    const el = document.getElementById('collections');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openProduct = (product) => {
    setActiveProduct(product);
    setActiveSize(product.sizes[0] || 'Free Size');
    setShowSizeChart(false);
    setPincodeMsg(null);
  };

  const addToCart = (product, size) => {
    const chosenSize = size || product.sizes[0] || 'Free Size';
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.sku === product.sku && item.size === chosenSize);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...product, size: chosenSize, qty: 1 }];
    });
    setCartBump(false);
    requestAnimationFrame(() => setCartBump(true));
    setTimeout(() => setCartBump(false), 500);
    showToast(`Added to bag — ${product.name}`);
  };

  const updateQty = (sku, size, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.sku === sku && item.size === size ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (sku, size) => {
    setCart((prev) => prev.filter((item) => !(item.sku === sku && item.size === size)));
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const couponDiscount =
    appliedCoupon === STORE_CONFIG.firstOrderCouponCode &&
    subtotal >= STORE_CONFIG.firstOrderCouponMinOrder
      ? STORE_CONFIG.firstOrderCouponDiscount
      : 0;
  const isPrepaid = customer.paymentPref.includes('Prepaid');
  const prepaidDiscount = isPrepaid
    ? Math.round(((subtotal - couponDiscount) * STORE_CONFIG.prepaidDiscountPercent) / 100)
    : 0;
  const shippingFee =
    subtotal === 0 || subtotal >= STORE_CONFIG.freeShippingThreshold
      ? 0
      : STORE_CONFIG.standardShippingFee;
  const grandTotal = Math.max(0, subtotal - couponDiscount - prepaidDiscount + shippingFee);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPincodeMsg({ ok: false, text: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }
    setPincodeMsg({
      ok: true,
      text: `Delivery available to ${pincode.trim()} • Est. 3–6 working days • Same-day dispatch before ${STORE_CONFIG.dispatchCutoff}`,
    });
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code !== STORE_CONFIG.firstOrderCouponCode) {
      showToast(`Try code ${STORE_CONFIG.firstOrderCouponCode} for ₹150 off`);
      return;
    }
    if (subtotal < STORE_CONFIG.firstOrderCouponMinOrder) {
      showToast(`Minimum order ₹${STORE_CONFIG.firstOrderCouponMinOrder} for ${code}`);
      return;
    }
    setAppliedCoupon(code);
    showToast(`Coupon ${code} applied!`);
  };

  const handleWhatsAppCheckout = () => {
    if (cart.length === 0) return;
    const lines = cart
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name} (${i.sku}) | Size: ${i.size} | Qty: ${i.qty} — ${formatINR(
            i.price * i.qty
          )}`
      )
      .join('\n');

    const msg = [
      `Namaste ${STORE_CONFIG.brandName}! I would like to place an order:`,
      '',
      lines,
      '',
      `Subtotal: ${formatINR(subtotal)}`,
      couponDiscount ? `Coupon (${appliedCoupon}): -${formatINR(couponDiscount)}` : null,
      prepaidDiscount ? `Prepaid Discount (5%): -${formatINR(prepaidDiscount)}` : null,
      `Shipping: ${shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}`,
      `*Total: ${formatINR(grandTotal)}*`,
      '',
      `Payment Preference: ${customer.paymentPref}`,
      customer.name ? `Name: ${customer.name}` : null,
      customer.phone ? `Phone: ${customer.phone}` : null,
      customer.address ? `Address: ${customer.address}` : null,
      customer.city || customer.pincode
        ? `City/PIN: ${customer.city} ${customer.pincode}`
        : null,
      '',
      'Please confirm availability and payment details.',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedOccasion('All');
    setSelectedFabric('All');
    setSelectedPriceId('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <>
      {/* Opening Brand Preloader Curtain */}
      <div className={`preloader ${showPreloader ? '' : 'hide'}`} aria-hidden={!showPreloader}>
        <div className="preloader-inner">
          <NeelkanthLogo size={92} variant="preloader" />
          <div className="preloader-title">{STORE_CONFIG.brandName}</div>
          <div className="preloader-sub">Sarees • Suits • Heritage</div>
          <div className="preloader-bar">
            <div className="preloader-bar-fill" />
          </div>
        </div>
      </div>

      {/* Gold Scroll Progress Hairline */}
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />

      {/* Top Announcement Bar Marquee */}
      <div className="announcement-bar" aria-label="Store announcements">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <React.Fragment key={dup}>
              <span>
                Free Shipping above <strong>{formatINR(STORE_CONFIG.freeShippingThreshold)}</strong>
              </span>
              <span className="marquee-dot">✦</span>
              <span>
                Extra <strong>{STORE_CONFIG.prepaidDiscountPercent}% Off</strong> on UPI Prepaid
              </span>
              <span className="marquee-dot">✦</span>
              <span>
                Use code <strong>{STORE_CONFIG.firstOrderCouponCode}</strong> for ₹150 off first
                order
              </span>
              <span className="marquee-dot">✦</span>
              <span>
                Same-Day Dispatch before <strong>{STORE_CONFIG.dispatchCutoff}</strong>
              </span>
              <span className="marquee-dot">✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
            <NeelkanthLogo size={46} variant="header" />
            <span className="brand-text">
              <span className="brand-name">{STORE_CONFIG.brandName}</span>
              <span className="brand-sub">{STORE_CONFIG.tagline}</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            <button className="nav-link" onClick={() => jumpToCatalog('sarees')}>
              Sarees
            </button>
            <button className="nav-link" onClick={() => jumpToCatalog('unstitched')}>
              Unstitched Suits
            </button>
            <button className="nav-link" onClick={() => jumpToCatalog('stitched')}>
              Stitched Suits
            </button>
            <a href="#instagram" className="nav-link">
              Instagram
            </a>
            <a href="#visit-store" className="nav-link">
              Our Store
            </a>
          </nav>

          <div className="header-actions">
            <button
              className="icon-btn"
              onClick={() => setAiCallOpen(true)}
              title="Talk to Meera (AI Calling Assistant)"
            >
              <PhoneCall size={15} />
              <span>AI Call</span>
            </button>
            <a
              href={STORE_CONFIG.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="icon-btn"
              aria-label="Instagram"
            >
              <Instagram size={16} />
            </a>
            <button
              className={`icon-btn cart-btn ${cartBump ? 'bump' : ''}`}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={16} />
              <span>Bag</span>
              <span className="cart-count">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <img
            src="./images/hero-banner.jpg"
            alt="Royal peacock blue silk saree from Neelkanth Vastralaya"
            className="hero-bg"
          />
          <div className="hero-overlay" />
          <div className="hero-particles" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="container">
            <div className="hero-content">
              <span className="hero-kicker hero-anim delay-1">
                <Sparkles size={14} /> Offline Trust • Now Online Pan-India
              </span>
              <h1 className="hero-anim delay-2">
                Timeless Sarees &amp; Ladies Suits,{' '}
                <span className="text-shimmer">Handpicked</span> at Our Store.
              </h1>
              <p className="hero-anim delay-3">
                {STORE_CONFIG.promiseLine} Discover Banarasi silk sarees, breathable cotton &amp;
                Chanderi unstitched sets, and ready-to-wear stitched suits—checked personally
                before every dispatch.
              </p>
              <div className="hero-ctas hero-anim delay-4">
                <button className="btn btn-primary" onClick={() => jumpToCatalog('sarees')}>
                  Shop Sarees
                </button>
                <button className="btn btn-secondary" onClick={() => jumpToCatalog('stitched')}>
                  Shop Suits
                </button>
                <button className="btn btn-gold" onClick={() => setAiCallOpen(true)}>
                  <PhoneCall size={16} /> Call Meera (AI)
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Namaste ${STORE_CONFIG.brandName}! I would like to book a 10-minute WhatsApp video call to see your latest sarees and suits.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-whatsapp"
                >
                  <Video size={16} /> Video-Call Shopping
                </a>
              </div>
            </div>
          </div>
          <div className="hero-seal" aria-hidden="true">
            <div>
              <strong>₹1 Cr+</strong>
              <span>Trusted Offline</span>
            </div>
          </div>
        </section>

        {/* Trust Strip */}
        <section className="trust-strip">
          <div className="container trust-grid">
            <div className="trust-item">
              <span className="trust-icon">
                <ShieldCheck size={19} />
              </span>
              <div>
                <div className="trust-title">100% Quality Checked</div>
                <div className="trust-desc">Verified at our offline store</div>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <Truck size={19} />
              </span>
              <div>
                <div className="trust-title">Pan-India Delivery</div>
                <div className="trust-desc">Same-day dispatch before 2 PM</div>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <MessageCircle size={19} />
              </span>
              <div>
                <div className="trust-title">Easy WhatsApp Orders</div>
                <div className="trust-desc">UPI &amp; confirmed COD support</div>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <Video size={19} />
              </span>
              <div>
                <div className="trust-title">Live Video Preview</div>
                <div className="trust-desc">See real daylight colors first</div>
              </div>
            </div>
          </div>
        </section>

        {/* Shop by Category */}
        <section className="section">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <OrnamentDivider />
                <div className="section-kicker">Curated Collections</div>
                <h2>Shop by Category</h2>
              </div>
            </Reveal>
            <Reveal delay={100} className="category-grid">
              <button className="cat-card" onClick={() => jumpToCatalog('sarees')}>
                <img src="./images/saree-banarasi.jpg" alt="Sarees" />
                <div className="cat-card-overlay">
                  <h3>Sarees</h3>
                  <span>Banarasi, Organza &amp; Silk</span>
                </div>
              </button>
              <button className="cat-card" onClick={() => jumpToCatalog('unstitched')}>
                <img src="./images/suit-unstitched.jpg" alt="Unstitched Suits" />
                <div className="cat-card-overlay">
                  <h3>Unstitched Suits</h3>
                  <span>Chanderi, Cotton &amp; Festive</span>
                </div>
              </button>
              <button className="cat-card" onClick={() => jumpToCatalog('stitched')}>
                <img src="./images/suit-stitched.jpg" alt="Stitched Suits" />
                <div className="cat-card-overlay">
                  <h3>Stitched Suits</h3>
                  <span>Ready-to-wear S to XXL</span>
                </div>
              </button>
              <button className="cat-card" onClick={() => jumpToCatalog('all', 'under-1500')}>
                <img src="./images/suit-cotton.jpg" alt="Daily Cotton Picks" />
                <div className="cat-card-overlay">
                  <h3>Daily Cotton</h3>
                  <span>Comfort picks under ₹1,500</span>
                </div>
              </button>
            </Reveal>
          </div>
        </section>

        {/* Filterable Product Catalog */}
        <section className="section section-alt" id="collections">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <OrnamentDivider />
                <div className="section-kicker">Online Storefront</div>
                <h2>Explore Latest Arrivals</h2>
                <p className="section-sub">
                  Add pieces to your bag and confirm directly via WhatsApp with zero checkout
                  charges.
                </p>
              </div>
            </Reveal>

            <div className="filter-shell">
              <div className="category-pills">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    className={`pill ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="filter-controls">
                <div className="search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    className="input"
                    placeholder="Search saree, cotton, maroon, SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select"
                  value={selectedOccasion}
                  onChange={(e) => setSelectedOccasion(e.target.value)}
                  aria-label="Filter by Occasion"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o === 'All' ? 'All Occasions' : o}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={selectedFabric}
                  onChange={(e) => setSelectedFabric(e.target.value)}
                  aria-label="Filter by Fabric"
                >
                  {FABRICS.map((f) => (
                    <option key={f} value={f}>
                      {f === 'All' ? 'All Fabrics' : f}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={selectedPriceId}
                  onChange={(e) => setSelectedPriceId(e.target.value)}
                  aria-label="Filter by Price"
                >
                  {PRICE_BUCKETS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="filter-meta">
              <span>
                Showing <strong>{filteredProducts.length}</strong> of {PRODUCTS.length} designs
              </span>
              {(selectedCategory !== 'all' ||
                selectedOccasion !== 'All' ||
                selectedFabric !== 'All' ||
                selectedPriceId !== 'all' ||
                searchQuery) && (
                <button className="link-btn" onClick={resetFilters}>
                  Clear all filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <p>No matching outfits found for the selected filters.</p>
                <button className="btn btn-primary btn-sm" onClick={resetFilters}>
                  View All Designs
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((p, idx) => {
                  const off = calcOff(p.price, p.mrp);
                  return (
                    <Reveal key={p.sku} delay={(idx % 4) * 65}>
                      <article className="product-card" style={{ height: '100%' }}>
                        <button
                          className="product-img-wrap"
                          onClick={() => openProduct(p)}
                          aria-label={`View ${p.name}`}
                        >
                          <img src={p.image} alt={p.name} loading="lazy" />
                          {p.badge && <span className="product-badge">{p.badge}</span>}
                          {off > 0 && <span className="product-off">{off}% OFF</span>}
                          <span className="quick-view-pill">Quick View</span>
                        </button>
                        <div className="product-body">
                          <div className="product-meta">
                            {p.categoryLabel} • {p.occasion}
                          </div>
                          <h3 className="product-title" onClick={() => openProduct(p)}>
                            {p.name}
                          </h3>
                          <div className="product-fabric">
                            {p.fabric} • {p.color}
                          </div>
                          <div className="price-row">
                            <span className="price-now">{formatINR(p.price)}</span>
                            {p.mrp > p.price && (
                              <span className="price-mrp">{formatINR(p.mrp)}</span>
                            )}
                          </div>
                          <div className="product-actions">
                            <button
                              className="btn btn-primary btn-sm btn-full"
                              onClick={() =>
                                p.category === 'stitched' ? openProduct(p) : addToCart(p)
                              }
                            >
                              {p.category === 'stitched' ? 'Select Size' : 'Add to Bag'}
                            </button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Shop by Price */}
        <section className="section">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <OrnamentDivider />
                <div className="section-kicker">Easy Browsing</div>
                <h2>Shop by Budget</h2>
              </div>
            </Reveal>
            <Reveal delay={90} className="price-strip">
              <button className="price-tile" onClick={() => jumpToCatalog('all', 'under-1500')}>
                <div className="price-tile-label">Under ₹1,500</div>
                <div className="price-tile-sub">Daily cotton &amp; office wear</div>
              </button>
              <button className="price-tile" onClick={() => jumpToCatalog('all', '1500-3000')}>
                <div className="price-tile-label">₹1,500 – ₹3,000</div>
                <div className="price-tile-sub">Festive Chanderi, organza &amp; sets</div>
              </button>
              <button className="price-tile" onClick={() => jumpToCatalog('all', 'above-3000')}>
                <div className="price-tile-label">Premium ₹3,000+</div>
                <div className="price-tile-sub">Banarasi silk &amp; bridal edits</div>
              </button>
              <button className="price-tile" onClick={() => jumpToCatalog('all', 'all')}>
                <div className="price-tile-label">View All</div>
                <div className="price-tile-sub">Browse complete collection</div>
              </button>
            </Reveal>
          </div>
        </section>

        {/* Instagram Showcase */}
        <section className="section section-alt" id="instagram">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <OrnamentDivider />
                <div className="section-kicker">As Seen On Reels</div>
                <h2>Shop from {STORE_CONFIG.instagramHandle}</h2>
                <p className="section-sub">
                  Tap any reel preview to open its product details and order directly.
                </p>
              </div>
              <a
                href={STORE_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Instagram size={16} /> Follow Us on Instagram
              </a>
            </Reveal>
            <div className="insta-grid">
              {INSTAGRAM_REELS.map((reel, idx) => {
                const match = PRODUCTS.find((p) => p.sku === reel.sku);
                return (
                  <Reveal key={reel.id} delay={idx * 70}>
                    <button
                      className="insta-card"
                      style={{ width: '100%' }}
                      onClick={() => match && openProduct(match)}
                    >
                      <img src={reel.image} alt={reel.title} loading="lazy" />
                      <span className="insta-play">
                        <Play size={15} fill="currentColor" />
                      </span>
                      <div className="insta-caption">
                        <strong>{reel.title}</strong>
                        <span>{reel.subtitle}</span>
                      </div>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Offline Store & Video Call CTA */}
        <section className="section" id="visit-store">
          <div className="container">
            <Reveal className="store-cta">
              <div className="store-cta-watermark" aria-hidden="true">
                <NeelkanthLogo size={240} variant="light" />
              </div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <h2>Want to See the Fabric Live Before Buying?</h2>
                <p>
                  Visit our offline store for the complete wedding &amp; festive range, or book a
                  quick <strong>10-minute WhatsApp video call</strong> from the comfort of home.
                  We show true daylight colors and help you pick the right size.
                </p>
              </div>
              <div className="store-cta-actions">
                <a
                  href={buildWhatsAppUrl(
                    `Namaste ${STORE_CONFIG.brandName}! Please share available slots for a WhatsApp video call shopping session.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gold"
                >
                  <Video size={16} /> Book Video Call
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Namaste ${STORE_CONFIG.brandName}! Please share your shop location pin on Google Maps.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  <MapPin size={16} /> Get Store Location
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <NeelkanthLogo size={48} variant="footer" />
                <h3 className="footer-brand" style={{ margin: 0 }}>
                  {STORE_CONFIG.brandName}
                </h3>
              </div>
              <p style={{ fontSize: '0.84rem', margin: '0 0 12px', maxWidth: 320 }}>
                {STORE_CONFIG.promiseLine} {STORE_CONFIG.storeTimings}.
              </p>
              <p style={{ fontSize: '0.8rem', margin: 0, color: 'rgba(255,255,255,0.68)' }}>
                {STORE_CONFIG.storeAddress}
              </p>
            </div>

            <div className="footer-col">
              <h4>Collections</h4>
              <div className="footer-links">
                <button className="footer-link" onClick={() => jumpToCatalog('sarees')}>
                  Sarees
                </button>
                <button className="footer-link" onClick={() => jumpToCatalog('unstitched')}>
                  Unstitched Ladies Suits
                </button>
                <button className="footer-link" onClick={() => jumpToCatalog('stitched')}>
                  Ready-to-Wear Stitched Suits
                </button>
                <button className="footer-link" onClick={() => jumpToCatalog('all', 'under-1500')}>
                  Daily Cotton Picks
                </button>
              </div>
            </div>

            <div className="footer-col">
              <h4>Customer Care</h4>
              <div className="footer-links">
                <button className="footer-link" onClick={() => setActivePolicy('shipping')}>
                  Shipping &amp; Delivery Policy
                </button>
                <button className="footer-link" onClick={() => setActivePolicy('returns')}>
                  Return &amp; Exchange Policy
                </button>
                <button className="footer-link" onClick={() => setActivePolicy('privacy')}>
                  Privacy Policy
                </button>
                <button className="footer-link" onClick={() => setActivePolicy('terms')}>
                  Terms &amp; Grievance Info
                </button>
              </div>
            </div>

            <div className="footer-col">
              <h4>Connect</h4>
              <div className="footer-links">
                <a
                  className="footer-link"
                  href={STORE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram ({STORE_CONFIG.instagramHandle})
                </a>
                <a
                  className="footer-link"
                  href={buildWhatsAppUrl(`Namaste ${STORE_CONFIG.brandName}! I have a question.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp: {STORE_CONFIG.displayPhone}
                </a>
                <span className="footer-link">{STORE_CONFIG.email}</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {STORE_CONFIG.brandName}. All rights reserved.
            </span>
            <span>All prices inclusive of GST • Slight color variation may occur due to lighting.</span>
          </div>
        </div>
      </footer>

      {/* Floating Action Stack: AI Call Agent + WhatsApp */}
      <div className="fab-stack">
        <button
          className="fab-ai"
          onClick={() => setAiCallOpen(true)}
          aria-label="Call Meera AI Assistant"
        >
          <PhoneCall size={17} />
          <span>Call Meera (AI)</span>
        </button>
        <a
          href={buildWhatsAppUrl(
            `Namaste ${STORE_CONFIG.brandName}! I am browsing your website and need help choosing an outfit.`
          )}
          target="_blank"
          rel="noreferrer"
          className="fab-wa"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={18} />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Live AI Voice Calling Agent Modal */}
      <AiCallAgent
        open={aiCallOpen}
        onClose={() => setAiCallOpen(false)}
        onSelectProduct={(p) => openProduct(p)}
      />

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          className="backdrop"
          onClick={(e) => e.target === e.currentTarget && setActiveProduct(null)}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-label={activeProduct.name}>
            <button
              className="modal-close"
              onClick={() => setActiveProduct(null)}
              aria-label="Close product details"
            >
              <X size={18} />
            </button>
            <div className="pdp-grid">
              <div className="pdp-media">
                <img src={activeProduct.image} alt={activeProduct.name} />
              </div>
              <div className="pdp-info">
                <div className="pdp-sku">
                  {activeProduct.categoryLabel} • SKU: {activeProduct.sku}
                </div>
                <h2>{activeProduct.name}</h2>

                <div className="price-row" style={{ marginBottom: 12 }}>
                  <span className="price-now" style={{ fontSize: '1.35rem' }}>
                    {formatINR(activeProduct.price)}
                  </span>
                  {activeProduct.mrp > activeProduct.price && (
                    <>
                      <span className="price-mrp">{formatINR(activeProduct.mrp)}</span>
                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          color: 'var(--success)',
                        }}
                      >
                        {calcOff(activeProduct.price, activeProduct.mrp)}% OFF
                      </span>
                    </>
                  )}
                </div>

                <div className="nudge-box">
                  Inclusive of GST • <strong>Save {STORE_CONFIG.prepaidDiscountPercent}%</strong> on
                  UPI prepaid orders • Use <strong>{STORE_CONFIG.firstOrderCouponCode}</strong> for
                  ₹150 off orders above ₹1,200.
                </div>

                <p className="pdp-desc">{activeProduct.description}</p>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  <span>
                    {activeProduct.category === 'stitched' ? 'Select Size:' : 'Option:'}{' '}
                    {activeSize}
                  </span>
                  {activeProduct.category === 'stitched' && (
                    <button
                      className="link-btn"
                      onClick={() => setShowSizeChart((s) => !s)}
                    >
                      {showSizeChart ? 'Hide Size Chart' : 'View Size Chart'}
                    </button>
                  )}
                </div>

                <div className="size-row">
                  {activeProduct.sizes.map((sz) => (
                    <button
                      key={sz}
                      className={`size-chip ${activeSize === sz ? 'active' : ''}`}
                      onClick={() => setActiveSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                {showSizeChart && (
                  <table className="specs-table" style={{ background: 'var(--bg)', padding: 8 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: 6 }}>Size</th>
                        <th style={{ textAlign: 'left', padding: 6 }}>Bust</th>
                        <th style={{ textAlign: 'left', padding: 6 }}>Waist</th>
                        <th style={{ textAlign: 'left', padding: 6 }}>Hip</th>
                        <th style={{ textAlign: 'left', padding: 6 }}>Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td style={{ padding: 6 }}>{row.size}</td>
                          <td style={{ padding: 6 }}>{row.bust}</td>
                          <td style={{ padding: 6 }}>{row.waist}</td>
                          <td style={{ padding: 6 }}>{row.hip}</td>
                          <td style={{ padding: 6 }}>{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <table className="specs-table">
                  <tbody>
                    {Object.entries(activeProduct.specs).map(([k, v]) => (
                      <tr key={k}>
                        <td>{k}</td>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <form className="pincode-box" onSubmit={handleCheckPincode}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter 6-digit PIN code"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  />
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Check
                  </button>
                </form>
                {pincodeMsg && (
                  <div className={`pincode-msg ${pincodeMsg.ok ? '' : 'error'}`}>
                    {pincodeMsg.text}
                  </div>
                )}

                <div className="pdp-ctas">
                  <button
                    className="btn btn-primary btn-full"
                    onClick={() => {
                      addToCart(activeProduct, activeSize);
                      setActiveProduct(null);
                      setCartOpen(true);
                    }}
                  >
                    <ShoppingBag size={16} /> Add to Bag — {formatINR(activeProduct.price)}
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Namaste ${STORE_CONFIG.brandName}! I am interested in:\n${activeProduct.name} (${activeProduct.sku})\nSize: ${activeSize}\nPrice: ${formatINR(
                        activeProduct.price
                      )}\nPlease confirm availability.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp btn-full"
                  >
                    <MessageCircle size={16} /> Ask / Order on WhatsApp
                  </a>
                  {activeProduct.videoCallEligible && (
                    <a
                      href={buildWhatsAppUrl(
                        `Namaste ${STORE_CONFIG.brandName}! Can I see a quick live video of ${activeProduct.name} (${activeProduct.sku})?`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-full btn-sm"
                    >
                      <Video size={15} /> Request Live Video Preview
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Cart Drawer */}
      {cartOpen && (
        <div
          className="backdrop drawer-backdrop"
          onClick={(e) => e.target === e.currentTarget && setCartOpen(false)}
        >
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping Bag">
            <div className="drawer-head">
              <h3>Your Bag ({cartCount})</h3>
              <button
                className="icon-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
              >
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body">
              {cart.length === 0 ? (
                <div className="empty-state">
                  <p>Your shopping bag is empty.</p>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setCartOpen(false);
                      jumpToCatalog('all');
                    }}
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <>
                  <div className="ship-progress">
                    {subtotal >= STORE_CONFIG.freeShippingThreshold ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={15} color="#1b6e4a" />
                        You unlocked <strong>FREE Shipping!</strong>
                      </span>
                    ) : (
                      <span>
                        Add{' '}
                        <strong>
                          {formatINR(STORE_CONFIG.freeShippingThreshold - subtotal)}
                        </strong>{' '}
                        more for <strong>FREE Shipping</strong>
                      </span>
                    )}
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            (subtotal / STORE_CONFIG.freeShippingThreshold) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {cart.map((item) => (
                    <div className="cart-item" key={`${item.sku}-${item.size}`}>
                      <img src={item.image} alt={item.name} />
                      <div className="cart-item-info">
                        <h4>{item.name}</h4>
                        <div className="cart-item-meta">
                          {item.sku} • {item.size}
                        </div>
                        <div className="qty-row">
                          <div className="qty-control">
                            <button
                              onClick={() => updateQty(item.sku, item.size, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span>{item.qty}</span>
                            <button
                              onClick={() => updateQty(item.sku, item.size, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <strong>{formatINR(item.price * item.qty)}</strong>
                          <button
                            className="link-btn"
                            onClick={() => removeItem(item.sku, item.size)}
                            aria-label="Remove item"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Box */}
                  <div className="pincode-box" style={{ marginTop: 14 }}>
                    <input
                      type="text"
                      className="input"
                      placeholder={`Coupon (${STORE_CONFIG.firstOrderCouponCode})`}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button className="btn btn-secondary btn-sm" onClick={handleApplyCoupon}>
                      Apply
                    </button>
                  </div>

                  {/* Delivery Details for WhatsApp Checkout */}
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, marginTop: 12 }}>
                    Delivery Details (sent on WhatsApp)
                  </div>
                  <div className="checkout-fields">
                    <input
                      className="input"
                      placeholder="Full Name"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="Phone Number"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    />
                    <input
                      className="input full"
                      placeholder="Full Address / Landmark"
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="City"
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="PIN Code"
                      maxLength={6}
                      value={customer.pincode}
                      onChange={(e) =>
                        setCustomer({ ...customer, pincode: e.target.value.replace(/\D/g, '') })
                      }
                    />
                    <select
                      className="select full"
                      value={customer.paymentPref}
                      onChange={(e) => setCustomer({ ...customer, paymentPref: e.target.value })}
                    >
                      <option>UPI / Prepaid (Extra 5% Off)</option>
                      <option>Cash on Delivery (Confirmed via WhatsApp)</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="drawer-foot">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="summary-row" style={{ color: 'var(--success)' }}>
                    <span>Coupon ({appliedCoupon})</span>
                    <span>-{formatINR(couponDiscount)}</span>
                  </div>
                )}
                {prepaidDiscount > 0 && (
                  <div className="summary-row" style={{ color: 'var(--success)' }}>
                    <span>Prepaid Discount (5%)</span>
                    <span>-{formatINR(prepaidDiscount)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Estimated Total</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
                <button
                  className="btn btn-whatsapp btn-full"
                  style={{ marginTop: 12 }}
                  onClick={handleWhatsAppCheckout}
                >
                  <MessageCircle size={17} /> Order on WhatsApp (₹0 Fees)
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Legal / Policy Modal */}
      {activePolicy && POLICY_DOCS[activePolicy] && (
        <div
          className="backdrop"
          onClick={(e) => e.target === e.currentTarget && setActivePolicy(null)}
        >
          <div className="modal modal-sm" role="dialog" aria-modal="true">
            <button
              className="modal-close"
              onClick={() => setActivePolicy(null)}
              aria-label="Close policy"
            >
              <X size={18} />
            </button>
            <div className="policy-content">
              <h3>{POLICY_DOCS[activePolicy].title}</h3>
              <ul>
                {POLICY_DOCS[activePolicy].body.map((line, i) => (
                  <li key={i} style={{ marginBottom: 8 }}>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
