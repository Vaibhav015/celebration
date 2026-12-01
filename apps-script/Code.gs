/** @OnlyCurrentDoc */

/**
 * Saves each RSVP as a row in this Google Sheet.
 *
 * Setup (one time):
 *  1. Create a Google Sheet → Extensions → Apps Script.
 *  2. Replace everything in Code.gs with this file → Save.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as: Me
 *       Who has access: Anyone
 *     → Deploy → authorise → copy the Web app URL (ends in /exec).
 *  4. Paste that URL into CONFIG.rsvpUrl in script.js.
 *
 * After editing this script, use Deploy → Manage deployments → Edit →
 * Version: New version, so the same URL picks up the change.
 */

const SHEET_NAME = 'RSVPs';
const TIME_ZONE = 'Asia/Kolkata'; // IST
const HEADERS = ['Received at (IST)', 'Name', 'Attending', 'Guests', 'Message'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const p = (e && e.parameter) || {};
    sheet.appendRow([
      Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, hh:mm:ss a'),
      clean_(p.name, 80),
      p.attending === 'Yes' ? 'Yes' : 'No',
      Math.min(Math.max(Number(p.guests) || 0, 0), 10),
      clean_(p.message, 400),
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the URL in a browser just confirms it's live.
function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is live' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSpreadsheetTimeZone() !== TIME_ZONE) ss.setSpreadsheetTimeZone(TIME_ZONE);
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Trim, cap length, and stop typed text from being treated as a formula.
function clean_(value, max) {
  const s = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
