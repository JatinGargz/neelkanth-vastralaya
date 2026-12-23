/**
 * =====================================================================
 * NEELKANTH VASTRALAYA — FREE GOOGLE SHEETS ORDER & CALL TRACKER
 * Cost: ₹0/month forever! Works with your website, Meera AI Call Agent,
 * and later with Bolna AI / Vapi phone webhooks.
 *
 * SETUP (3 Minutes):
 * 1. Open Google Sheets -> Create new sheet named "Neelkanth Orders".
 * 2. Go to Extensions -> Apps Script -> Paste this entire code -> Save.
 * 3. Click Deploy -> New Deployment -> Select "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the generated Web App URL and paste it into `storeConfig.js`
 *    under `orderWebhookUrl`.
 * =====================================================================
 */

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Handle Video Call / Human Callback requests
    if (payload.type === 'callback' || payload.type === 'video_call') {
      var cbSheet = getOrCreateSheet(ss, 'Callbacks_VideoCalls', [
        'Timestamp',
        'Source',
        'Customer Name',
        'Phone',
        'Preferred Slot',
        'Reason',
        'Status',
      ]);
      cbSheet.appendRow([
        new Date(),
        payload.source || 'Website',
        payload.customerName || '',
        payload.phone || '',
        payload.preferredTime || 'ASAP',
        payload.reason || 'Video Call Shopping',
        'PENDING',
      ]);
      return jsonResponse({ ok: true, saved: 'callback' });
    }

    // Default: Save Order
    var orderSheet = getOrCreateSheet(ss, 'Orders', [
      'Order ID',
      'Timestamp',
      'Source',
      'Customer Name',
      'Phone',
      'Item / SKU',
      'Size',
      'Qty',
      'Address',
      'PIN Code',
      'Payment Pref',
      'Total (INR)',
      'Order Status',
      'Courier',
      'Tracking ID',
    ]);

    var orderId = payload.orderId || 'NV-' + Math.floor(1000 + Math.random() * 9000);
    orderSheet.appendRow([
      orderId,
      new Date(),
      payload.source || 'Website',
      payload.customerName || '',
      payload.phone || '',
      (payload.itemName || '') + (payload.sku ? ' (' + payload.sku + ')' : ''),
      payload.size || 'Free Size',
      payload.qty || 1,
      payload.address || '',
      payload.pincode || '',
      payload.paymentPref || 'UPI Prepaid',
      payload.total || 0,
      'NEW - CONFIRM',
      '',
      '',
    ]);

    return jsonResponse({ ok: true, orderId: orderId });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
