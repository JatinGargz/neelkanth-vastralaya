// ==============================================================
// MEERA — FREE HINGLISH AI CALLING AGENT BRAIN (NEELKANTH VASTRALAYA)
// Zero API fees: runs right in the browser using live product catalog.
// ==============================================================

import { PRODUCTS } from './products.js';
import { STORE_CONFIG } from './storeConfig.js';

export const QUICK_PROMPTS = [
  'Saree dikhao under 3000',
  'Stitched suit ka price?',
  'Delivery kitne din mein?',
  'Mujhe order place karna hai',
  'PIN 110001 check karo',
  'Video call book karni hai',
];

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const INITIAL_GREETING = {
  sender: 'meera',
  text: `Namaste! ${STORE_CONFIG.brandName} mein aapka swagat hai. Main Meera bol rahi hoon — aap saree ya ladies suit ke baare mein poochna chahti hain, delivery check karni hai, ya order place karna hai?`,
  cards: [],
};

/**
 * Generates a unique local demo Order ID.
 */
export function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `NV-${rand}`;
}

/**
 * Match products from the real store catalog based on natural Hinglish text.
 */
function findMatchingProducts(text) {
  const q = text.toLowerCase();
  const maxPriceMatch = q.match(/(?:under|below|ke neeche|tak|within|budget)\s*₹?\s*(\d{3,5})/);
  const maxPrice = maxPriceMatch ? Number(maxPriceMatch[1]) : Infinity;

  let matches = PRODUCTS.filter((p) => p.price <= maxPrice);

  if (q.includes('saree') || q.includes('sadi') || q.includes('saari') || q.includes('banarasi') || q.includes('organza')) {
    matches = matches.filter((p) => p.category === 'sarees');
  } else if (q.includes('unstitch') || q.includes('material') || q.includes('kapda') || q.includes('dress material')) {
    matches = matches.filter((p) => p.category === 'unstitched');
  } else if (q.includes('stitch') || q.includes('ready') || q.includes('kurta') || q.includes('suit')) {
    if (!q.includes('unstitch')) {
      matches = matches.filter((p) => p.category === 'stitched' || p.category === 'unstitched');
    }
  }

  // Refine by fabric or color keyword if mentioned
  const keywords = ['maroon', 'pink', 'blush', 'teal', 'peacock', 'blue', 'mustard', 'sage', 'cotton', 'silk', 'banarasi', 'organza', 'chanderi', 'bridal', 'wedding', 'festive', 'daily', 'office'];
  const hitKeywords = keywords.filter((k) => q.includes(k));
  if (hitKeywords.length > 0) {
    const refined = matches.filter((p) => {
      const hay = `${p.name} ${p.fabric} ${p.color} ${p.occasion}`.toLowerCase();
      return hitKeywords.some((k) => hay.includes(k));
    });
    if (refined.length > 0) matches = refined;
  }

  return matches.slice(0, 3);
}

/**
 * Stateful Hinglish conversation handler for Meera.
 * Returns { reply, cards, nextOrderState, completedOrder, callbackBooking }
 */
export function getMeeraResponse(rawInput, orderState) {
  const input = (rawInput || '').trim();
  const q = input.toLowerCase();

  // ---- Active Order Capture Flow ----
  if (orderState && orderState.active) {
    if (q === 'cancel' || q.includes('nahi chahiye') || q.includes('band karo') || q.includes('stop order')) {
      return {
        reply: 'Koi baat nahi ji! Order cancel kar diya hai. Aap aur koi saree ya suit dekhna chahti hain?',
        cards: [],
        nextOrderState: null,
      };
    }

    if (orderState.step === 'item') {
      const matches = findMatchingProducts(input);
      const chosen = matches[0] || PRODUCTS[0];
      return {
        reply: `Badhiya ji! ${chosen.name} (${formatINR(chosen.price)}) note kar liya. ${
          chosen.category === 'stitched'
            ? 'Aapko kaunsa size chahiye — S, M, L, XL ya XXL?'
            : 'Ab kripya apna poora naam bataiye.'
        }`,
        cards: [chosen],
        nextOrderState: {
          ...orderState,
          item: chosen,
          size: chosen.category === 'stitched' ? '' : chosen.sizes[0],
          step: chosen.category === 'stitched' ? 'size' : 'name',
        },
      };
    }

    if (orderState.step === 'size') {
      const sizeMatch = input.toUpperCase().match(/\b(XXL|XL|XS|S|M|L)\b/);
      const chosenSize = sizeMatch ? sizeMatch[1] : 'M';
      return {
        reply: `Perfect ji, size ${chosenSize} save kar liya. Ab apna poora naam bataiye.`,
        cards: [],
        nextOrderState: { ...orderState, size: chosenSize, step: 'name' },
      };
    }

    if (orderState.step === 'name') {
      return {
        reply: `Thank you ${input} ji! Ab apna 10-digit mobile / WhatsApp number bataiye.`,
        cards: [],
        nextOrderState: { ...orderState, customerName: input, step: 'phone' },
      };
    }

    if (orderState.step === 'phone') {
      const digits = input.replace(/\D/g, '').slice(-10);
      if (digits.length < 10) {
        return {
          reply: 'Kripya sahi 10-digit mobile number bataiye taaki hum WhatsApp pe confirmation bhej sakein.',
          cards: [],
          nextOrderState: orderState,
        };
      }
      return {
        reply: 'Number note ho gaya ji. Ab delivery address aur 6-digit PIN code bata dijiye.',
        cards: [],
        nextOrderState: { ...orderState, phone: digits, step: 'address' },
      };
    }

    if (orderState.step === 'address') {
      const pinMatch = input.match(/\b([1-9][0-9]{5})\b/);
      return {
        reply: 'Address save kar liya ji! Last question — aap UPI Prepaid (5% extra discount) prefer karengi ya Cash on Delivery (WhatsApp confirm ke saath)?',
        cards: [],
        nextOrderState: {
          ...orderState,
          address: input,
          pincode: pinMatch ? pinMatch[1] : '',
          step: 'payment',
        },
      };
    }

    if (orderState.step === 'payment') {
      const isPrepaid = !q.includes('cod') && !q.includes('cash');
      const item = orderState.item;
      const shipping = item.price >= STORE_CONFIG.freeShippingThreshold ? 0 : STORE_CONFIG.standardShippingFee;
      const discount = isPrepaid ? Math.round((item.price * STORE_CONFIG.prepaidDiscountPercent) / 100) : 0;
      const total = item.price - discount + shipping;
      const orderId = generateOrderId();

      const completedOrder = {
        orderId,
        createdAt: new Date().toISOString(),
        source: 'AI Call (Meera)',
        itemName: item.name,
        sku: item.sku,
        size: orderState.size || 'Free Size',
        qty: 1,
        customerName: orderState.customerName,
        phone: orderState.phone,
        address: orderState.address,
        pincode: orderState.pincode,
        paymentPref: isPrepaid ? 'UPI Prepaid (5% Off)' : 'Cash on Delivery',
        total,
        status: 'NEW - CONFIRM',
      };

      return {
        reply: `Shukriya ${orderState.customerName} ji! Aapka order ${orderId} note ho gaya hai — ${item.name}, total ${formatINR(total)} (${completedOrder.paymentPref}). Neeche button dabakar WhatsApp pe confirm kar dijiye, hum 2 PM se pehle dispatch kar denge!`,
        cards: [item],
        nextOrderState: null,
        completedOrder,
      };
    }
  }

  // ---- Start Order Intent ----
  if (
    q.includes('order place') ||
    q.includes('order karna') ||
    q.includes('buy') ||
    q.includes('kharidna') ||
    q.includes('book order') ||
    q.includes('len') && q.includes('hai')
  ) {
    return {
      reply: 'Zaroor ji! Main abhi aapka order note kar deti hoon. Aap kaunsi saree ya suit order karna chahti hain? (naam ya color batayein)',
      cards: [],
      nextOrderState: { active: true, step: 'item' },
    };
  }

  // ---- PIN Code Delivery Check ----
  const pinOnly = q.match(/\b([1-9][0-9]{5})\b/);
  if (pinOnly) {
    const pin = pinOnly[1];
    return {
      reply: `Ji! PIN code ${pin} pe delivery available hai. Estimated time 3 se 6 working days hai. Agar ${STORE_CONFIG.dispatchCutoff} se pehle order confirm hota hai toh aaj hi dispatch ho jaata hai. COD aur UPI dono available hain.`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Video Call / Human Escalation ----
  if (q.includes('video') || q.includes('live') || q.includes('owner') || q.includes('insaan') || q.includes('human') || q.includes('callback')) {
    return {
      reply: `Bilkul ji! ${STORE_CONFIG.brandName} mein 10-minute WhatsApp Video Call shopping free hai — bridal aur heavy suits ka real daylight color dikhaya jaata hai. Neeche "Book Video Call on WhatsApp" button se slot confirm kar lijiye!`,
      cards: [],
      nextOrderState: null,
      callbackBooking: true,
    };
  }

  // ---- Delivery / Shipping Info ----
  if (q.includes('delivery') || q.includes('shipping') || q.includes('dispatch') || q.includes('kitne din') || q.includes('courier')) {
    return {
      reply: `${formatINR(STORE_CONFIG.freeShippingThreshold)} se upar orders pe delivery bilkul FREE hai, warna flat ${formatINR(STORE_CONFIG.standardShippingFee)} lagta hai. Major cities mein 2–4 din aur baaki India mein 4–7 working days lagte hain. ${STORE_CONFIG.dispatchCutoff} se pehle confirm orders same day dispatch hote hain.`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Return / Exchange Policy ----
  if (q.includes('return') || q.includes('exchange') || q.includes('refund') || q.includes('replace')) {
    return {
      reply: 'Stitched suits mein 5 days ka size exchange milta hai (unused aur tag ke saath). Damaged ya wrong item ke liye parcel kholte hue continuous opening video zaroori hai. Unstitched cut-pieces aur fall/pico ki hui sarees return nahi hoti.',
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Discount / Coupon / Payment ----
  if (q.includes('discount') || q.includes('coupon') || q.includes('offer') || q.includes('cod') || q.includes('upi') || q.includes('payment')) {
    return {
      reply: `Pehle order pe code ${STORE_CONFIG.firstOrderCouponCode} se ₹150 off milta hai (₹1,200+ orders pe). UPI prepaid payment pe extra ${STORE_CONFIG.prepaidDiscountPercent}% discount bhi milta hai! Confirmed COD bhi available hai.`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Store Timing / Address ----
  if (q.includes('address') || q.includes('shop') || q.includes('location') || q.includes('timing') || q.includes('open') || q.includes('dukaan')) {
    return {
      reply: `Humara offline store rozana khula rehta hai (${STORE_CONFIG.storeTimings}). Exact Google Maps pin ke liye neeche WhatsApp button pe message kar dijiye, team turant share kar degi!`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Greeting ----
  if (q.match(/^(hi|hello|namaste|namaskar|hey|hlo)\b/) && q.length < 22) {
    return {
      reply: 'Namaste ji! Bataiye aaj kya dhoondh rahi hain — Banarasi/Organza saree, daily cotton suit, ya festive stitched set?',
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Product Search (Default smart fallback) ----
  if (
    q.includes('saree') ||
    q.includes('sadi') ||
    q.includes('saari') ||
    q.includes('suit') ||
    q.includes('kurta') ||
    q.includes('price') ||
    q.includes('rate') ||
    q.includes('cotton') ||
    q.includes('silk') ||
    q.includes('banarasi') ||
    q.includes('organza') ||
    q.includes('chanderi') ||
    q.includes('bridal') ||
    q.includes('dikhao') ||
    q.includes('under')
  ) {
    const matches = findMatchingProducts(input);
    if (matches.length > 0) {
      const top = matches[0];
      return {
        reply: `Ji! Mere paas ${matches.length} best options hain — sabse popular hai ${top.name} sirf ${formatINR(top.price)} mein (${top.fabric}). Neeche card pe tap karke details dekh sakti hain ya "order place karna hai" bol dijiye.`,
        cards: matches,
        nextOrderState: null,
      };
    }
  }

  return {
    reply: 'Samajh gayi ji! Aap mujhse saree ya ladies suit ka price, fabric, size, 6-digit PIN delivery, offers ya "order place karna hai" pooch sakti hain. Ya seedha humari team se WhatsApp video call book kar lijiye.',
    cards: PRODUCTS.slice(0, 2),
    nextOrderState: null,
  };
}
