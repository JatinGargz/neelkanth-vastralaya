# How to Launch This Website for ₹0 / Month

## Why We Built This First (Instead of Shopify)
- **Shopify** charges a monthly subscription fee after its trial.
- **This custom website** can be hosted **for ₹0/month** on **Vercel** or **Netlify** with free HTTPS security!
- Initially, orders go directly to your **WhatsApp Business** with **₹0 payment gateway charges** (customers pay via your existing GPay/PhonePe/UPI QR or confirmed COD).
- Whenever your online orders grow (e.g., 50+ orders/month), you can connect **Razorpay + Shiprocket** or move to a custom domain (`neelkanthvastralaya.in`, ~₹600–₹900/year).

---

## Step 1: Update Your Real Store Details (2 Minutes)
Open `src/data/storeConfig.js` and replace:
- `whatsappNumber`: your 10-digit WhatsApp Business number with `91` prefix (e.g. `'919876543210'`)
- `displayPhone`, `email`, `storeAddress`, `grievanceOfficer`

## Step 2: Add Your Real Product Photos & Prices
1. Put real clear daylight photos inside `public/images/`.
2. Open `src/data/products.js` and edit/add items (name, SKU, category, fabric, price, sizes, image filename).
3. You can organize all 120 SKUs first using `launch-kit/catalog-template.csv` in Excel or Google Sheets.

## Step 3: Put It Online for FREE (Vercel or Netlify)
1. Create a free **GitHub** account and upload this folder (`neelkanth-vastralaya`) as a repository.
2. Go to **vercel.com** (or **netlify.com**) → Sign in with GitHub → **Add New Project** → select `neelkanth-vastralaya`.
3. Click **Deploy** (Build command: `npm run build`, Output directory: `dist`).
4. In ~60 seconds, you get a free live link like `neelkanth-vastralaya.vercel.app`!
5. Paste that link into your `@_neelkanth_vastralaya` Instagram bio and share it on WhatsApp!

## Step 4: When You're Ready to Grow (Optional Later)
- Buy custom domain `neelkanthvastralaya.in` (~₹600–₹900/year) and connect it free inside Vercel/Netlify.
- Add **Razorpay** / **Cashfree** for automatic online payments.
- Add **Shiprocket** for automated courier labels and tracking.
