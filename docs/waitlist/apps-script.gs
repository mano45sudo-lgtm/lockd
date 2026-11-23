/**
 * Lockd waitlist → Google Sheet.
 *
 * Paste this into the sheet's Extensions → Apps Script editor, set SECRET to a
 * long random string (the same value as WAITLIST_SECRET on Cloudflare), then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Full steps: docs/waitlist/SETUP.md
 */

const SECRET = "CHANGE-ME-to-a-long-random-string";
const SHEET_NAME = "Waitlist";
const HEADERS = [
  "Submitted at (UTC)", "Name", "Email", "WhatsApp", "I am a", "Work",
  "UTM source", "UTM medium", "UTM campaign", "Came from", "Country", "City", "Device",
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (body.secret !== SECRET) return json({ ok: false, error: "unauthorised" });
    const r = body.row || {};
    const email = String(r.email || "").trim().toLowerCase();
    if (!email) return json({ ok: false, error: "missing email" });

    const sheet = getSheet();
    const last = sheet.getLastRow();

    // One row per email: a repeat signup tells them their existing place in line.
    if (last > 1) {
      const emails = sheet.getRange(2, 3, last - 1, 1).getValues();
      for (let i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).trim().toLowerCase() === email) {
          return json({ ok: true, already: true, position: i + 1 });
        }
      }
    }

    sheet.appendRow([
      r.submittedAt ? new Date(r.submittedAt) : new Date(),
      r.name || "", email, r.whatsapp ? "'" + r.whatsapp : "", r.role || "", r.work || "",
      r.utmSource || "", r.utmMedium || "", r.utmCampaign || "", r.referrer || "",
      r.country || "", r.city || "", r.device || "",
    ]);
    return json({ ok: true, position: sheet.getLastRow() - 1 });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#efedff");
  }
  return sheet;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
