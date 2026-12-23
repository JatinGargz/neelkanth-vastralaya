// ==============================================================
// MEERA — DESI HINGLISH AI CALLING AGENT BRAIN (NEELKANTH VASTRALAYA)
// Dual-text output:
//   - `text`: clean Hinglish for reading on screen
//   - `voiceText`: natural Devanagari Hindi so hi-IN female voices
//     (Swara / Google हिन्दी / Lekha) sound truly warm & desi Indian!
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
  text: `Namaste ji! ${STORE_CONFIG.brandName} mein aapka swagat hai. Main Meera bol rahi hoon — bataiye aaj kya dekhna pasand karengi? Saree, ladies suit, delivery check, ya order place karna hai?`,
  voiceText: `नमस्ते जी! नीलकंठ वस्त्रालय में आपका स्वागत है। मैं मीरा बोल रही हूँ। बताइए आज क्या देखना पसंद करेंगी? साड़ी, लेडीज़ सूट, डिलीवरी चेक करनी है, या ऑर्डर प्लेस करना है?`,
  cards: [],
};

export function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `NV-${rand}`;
}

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

  const keywords = [
    'maroon', 'pink', 'blush', 'teal', 'peacock', 'blue', 'mustard', 'sage',
    'cotton', 'silk', 'banarasi', 'organza', 'chanderi', 'bridal', 'wedding',
    'festive', 'daily', 'office',
  ];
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
 * Clean up Hinglish text when speaking via an en-IN voice (fallback if hi-IN isn't installed).
 */
export function normalizeForSpeech(text) {
  return (text || '')
    .replace(/₹\s*([\d,]+)/g, (_, num) => `${num.replace(/,/g, '')} rupees`)
    .replace(/\bNV-\d+\b/g, (sku) => sku.split('').join(' '))
    .replace(/[•✦✨🙏]/g, ', ')
    .replace(/[—–]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getMeeraResponse(rawInput, orderState) {
  const input = (rawInput || '').trim();
  const q = input.toLowerCase();

  // ---- Active Order Capture Flow ----
  if (orderState && orderState.active) {
    if (q === 'cancel' || q.includes('nahi chahiye') || q.includes('band karo') || q.includes('stop order')) {
      return {
        reply: 'Koi baat nahi ji! Order cancel kar diya hai. Aap aur koi saree ya suit dekhna chahti hain?',
        voiceText: 'कोई बात नहीं जी! ऑर्डर कैंसल कर दिया है। क्या आप और कोई साड़ी या सूट देखना चाहती हैं?',
        cards: [],
        nextOrderState: null,
      };
    }

    if (orderState.step === 'item') {
      const matches = findMatchingProducts(input);
      const chosen = matches[0] || PRODUCTS[0];
      const needSize = chosen.category === 'stitched';
      return {
        reply: `Bahut achha selection hai ji! ${chosen.name} (${formatINR(chosen.price)}) note kar liya. ${
          needSize
            ? 'Aapko kaunsa size chahiye — S, M, L, XL ya XXL?'
            : 'Ab kripya apna poora naam bata dijiye.'
        }`,
        voiceText: `बहुत अच्छा सिलेक्शन है जी! यह ${chosen.price} रुपये का है। ${
          needSize
            ? 'आपको कौन सा साइज चाहिए? स्मॉल, मीडियम, लार्ज, एक्स एल, या डबल एक्स एल?'
            : 'अब कृपया अपना पूरा नाम बता दीजिए।'
        }`,
        cards: [chosen],
        nextOrderState: {
          ...orderState,
          item: chosen,
          size: needSize ? '' : chosen.sizes[0],
          step: needSize ? 'size' : 'name',
        },
      };
    }

    if (orderState.step === 'size') {
      const sizeMatch = input.toUpperCase().match(/\b(XXL|XL|XS|S|M|L)\b/);
      const chosenSize = sizeMatch ? sizeMatch[1] : 'M';
      return {
        reply: `Bilkul ji, size ${chosenSize} save kar liya. Ab apna poora naam bataiye.`,
        voiceText: `बिल्कुल जी, साइज ${chosenSize} सेव कर लिया है। अब कृपया अपना पूरा नाम बता दीजिए।`,
        cards: [],
        nextOrderState: { ...orderState, size: chosenSize, step: 'name' },
      };
    }

    if (orderState.step === 'name') {
      return {
        reply: `Shukriya ${input} ji! Ab apna 10-digit WhatsApp ya mobile number bata dijiye.`,
        voiceText: `शुक्रिया ${input} जी! अब अपना दस डिजिट का व्हाट्सएप या मोबाइल नंबर बता दीजिए।`,
        cards: [],
        nextOrderState: { ...orderState, customerName: input, step: 'phone' },
      };
    }

    if (orderState.step === 'phone') {
      const digits = input.replace(/\D/g, '').slice(-10);
      if (digits.length < 10) {
        return {
          reply: 'Kripya poora 10-digit mobile number bataiye taaki hum WhatsApp par order confirmation bhej sakein.',
          voiceText: 'कृपया पूरा दस डिजिट का मोबाइल नंबर बता दीजिए, ताकि हम व्हाट्सएप पर ऑर्डर कन्फर्मेशन भेज सकें।',
          cards: [],
          nextOrderState: orderState,
        };
      }
      return {
        reply: 'Number note ho gaya ji! Ab apna delivery address aur 6-digit PIN code bata dijiye.',
        voiceText: 'नंबर नोट हो गया जी! अब अपना डिलीवरी एड्रेस और छह डिजिट का पिन कोड बता दीजिए।',
        cards: [],
        nextOrderState: { ...orderState, phone: digits, step: 'address' },
      };
    }

    if (orderState.step === 'address') {
      const pinMatch = input.match(/\b([1-9][0-9]{5})\b/);
      return {
        reply: 'Address save kar liya ji! Bas ek last sawal — aap UPI Prepaid (5% extra discount) lena chahengi ya Cash on Delivery?',
        voiceText: 'एड्रेस सेव कर लिया जी! बस एक आखिरी सवाल — आप यू पी आई प्रीपेड लेंगी जिसमें पांच प्रतिशत एक्स्ट्रा डिस्काउंट है, या कैश ऑन डिलीवरी?',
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
        reply: `Bahut shukriya ${orderState.customerName} ji! Aapka order ${orderId} note ho gaya hai — total ${formatINR(total)} (${completedOrder.paymentPref}). Neeche button par tap karke WhatsApp par confirm kar dijiye, hum aaj hi dispatch kar denge!`,
        voiceText: `बहुत शुक्रिया ${orderState.customerName} जी! आपका ऑर्डर नोट हो गया है। कुल अमाउंट ${total} रुपये है। नीचे बटन दबाकर व्हाट्सएप पर कन्फर्म कर दीजिए, हम दोपहर दो बजे से पहले डिस्पैच कर देंगे!`,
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
    (q.includes('len') && q.includes('hai'))
  ) {
    return {
      reply: 'Zaroor ji! Main abhi aapka order note kar deti hoon. Bataiye, kaunsi saree ya suit order karna chahti hain? Naam ya color bata dijiye.',
      voiceText: 'ज़रूर जी! मैं अभी आपका ऑर्डर नोट कर देती हूँ। बताइए, कौन सी साड़ी या सूट ऑर्डर करना चाहती हैं? नाम या कलर बता दीजिए।',
      cards: [],
      nextOrderState: { active: true, step: 'item' },
    };
  }

  // ---- PIN Code Check ----
  const pinOnly = q.match(/\b([1-9][0-9]{5})\b/);
  if (pinOnly) {
    const pin = pinOnly[1];
    return {
      reply: `Ji! PIN code ${pin} par delivery available hai. Estimated time 3 se 6 working days hai. Agar ${STORE_CONFIG.dispatchCutoff} se pehle confirm hota hai toh aaj hi dispatch ho jaata hai. COD aur UPI dono milenge.`,
      voiceText: `जी! पिन कोड ${pin.split('').join(' ')} पर डिलीवरी अवेलेबल है। तीन से छह वर्किंग डेज़ में पहुँच जाएगा। दोपहर दो बजे से पहले कन्फर्म करने पर आज ही डिस्पैच हो जाता है। सी ओ डी और यू पी आई दोनों उपलब्ध हैं।`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Video Call / Human Escalation ----
  if (q.includes('video') || q.includes('live') || q.includes('owner') || q.includes('insaan') || q.includes('human') || q.includes('callback')) {
    return {
      reply: `Bilkul ji! ${STORE_CONFIG.brandName} mein 10-minute WhatsApp Video Call shopping bilkul free hai — bridal aur heavy suits ka asli daylight color dikhaya jaata hai. Neeche button se slot book kar lijiye!`,
      voiceText: `बिल्कुल जी! नीलकंठ वस्त्रालय में दस मिनट की व्हाट्सएप वीडियो कॉल शॉपिंग बिल्कुल फ्री है। हम आपको असली डेलाइट कलर दिखाएंगे। नीचे बटन दबाकर स्लॉट बुक कर लीजिए!`,
      cards: [],
      nextOrderState: null,
      callbackBooking: true,
    };
  }

  // ---- Delivery / Shipping Info ----
  if (q.includes('delivery') || q.includes('shipping') || q.includes('dispatch') || q.includes('kitne din') || q.includes('courier')) {
    return {
      reply: `${formatINR(STORE_CONFIG.freeShippingThreshold)} se upar orders par delivery bilkul FREE hai, warna flat ${formatINR(STORE_CONFIG.standardShippingFee)} lagta hai. Major cities mein 2–4 din aur poore India mein 4–7 working days mein mil jaata hai.`,
      voiceText: `चौदह सौ निन्यानवे रुपये से ऊपर के ऑर्डर पर डिलीवरी बिल्कुल फ्री है, वरना सिर्फ़ उन्नासी रुपये लगते हैं। बड़े शहरों में दो से चार दिन, और पूरे इंडिया में चार से सात दिन में पार्सल पहुँच जाता है।`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Return / Exchange Policy ----
  if (q.includes('return') || q.includes('exchange') || q.includes('refund') || q.includes('replace')) {
    return {
      reply: 'Stitched suits mein 5 days ka size exchange milta hai (unused aur tags intact hone chahiye). Damage ya wrong item ke liye parcel kholte hue continuous opening video zaroori hai.',
      voiceText: 'स्टिच्ड सूट्स में पांच दिन का साइज एक्सचेंज मिलता है, बस टैग लगा होना चाहिए। किसी भी डैमेज या गलत पीस के लिए पार्सल खोलते हुए ओपनिंग वीडियो बनाना ज़रूरी है।',
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Discount / Coupon / Payment ----
  if (q.includes('discount') || q.includes('coupon') || q.includes('offer') || q.includes('cod') || q.includes('upi') || q.includes('payment')) {
    return {
      reply: `Pehle order par code ${STORE_CONFIG.firstOrderCouponCode} se ₹150 off milta hai (₹1,200+ orders par). UPI prepaid par extra ${STORE_CONFIG.prepaidDiscountPercent}% discount hai, aur confirmed COD bhi available hai!`,
      voiceText: `पहले ऑर्डर पर फर्स्ट वन फाइव ज़ीरो कोड से डेढ़ सौ रुपये की छूट मिलती है। यू पी आई प्रीपेड पर पांच प्रतिशत एक्स्ट्रा डिस्काउंट है, और कन्फर्म्ड कैश ऑन डिलीवरी भी उपलब्ध है!`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Store Timing / Address ----
  if (q.includes('address') || q.includes('shop') || q.includes('location') || q.includes('timing') || q.includes('open') || q.includes('dukaan')) {
    return {
      reply: `Humara offline store rozana khula rehta hai (${STORE_CONFIG.storeTimings}). Exact Google Maps pin ke liye WhatsApp par message kar dijiye, hum turant bhej denge!`,
      voiceText: `हमारी ऑफलाइन दुकान रोज़ाना सुबह साढ़े दस से रात साढ़े आठ बजे तक खुली रहती है। लोकेशन पिन के लिए व्हाट्सएप पर मैसेज कर दीजिए, हम तुरंत भेज देंगे!`,
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Greeting ----
  if (q.match(/^(hi|hello|namaste|namaskar|hey|hlo)\b/) && q.length < 22) {
    return {
      reply: 'Namaste ji! Bataiye aaj kya dekhna pasand karengi — Banarasi ya Organza saree, daily cotton suit, ya festive stitched set?',
      voiceText: 'नमस्ते जी! बताइए आज क्या देखना पसंद करेंगी? बनारसी या ऑर्गेंज़ा साड़ी, डेली कॉटन सूट, या फेस्टिव स्टिच्ड सेट?',
      cards: [],
      nextOrderState: null,
    };
  }

  // ---- Product Search ----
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
        reply: `Ji bilkul! Mere paas ${matches.length} khoobsurat options hain — sabse popular hai ${top.name}, sirf ${formatINR(top.price)} mein (${top.fabric}). Neeche card par tap karke details dekh sakti hain!`,
        voiceText: `जी बिल्कुल! मेरे पास ${matches.length} बहुत ही खूबसूरत ऑप्शन हैं। सबसे पॉपुलर डिज़ाइन सिर्फ़ ${top.price} रुपये का है। नीचे कार्ड पर टैप करके फोटो और डिटेल्स देख सकती हैं!`,
        cards: matches,
        nextOrderState: null,
      };
    }
  }

  return {
    reply: 'Samajh gayi ji! Aap mujhse saree ya ladies suit ka price, fabric, size, 6-digit PIN delivery, offers ya "order place karna hai" pooch sakti hain.',
    voiceText: 'समझ गई जी! आप मुझसे साड़ी या लेडीज़ सूट का प्राइस, फैब्रिक, साइज, पिन कोड डिलीवरी या ऑर्डर के बारे में पूछ सकती हैं।',
    cards: PRODUCTS.slice(0, 2),
    nextOrderState: null,
  };
}
