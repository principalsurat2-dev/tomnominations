/**
 * Teacher of the Month — Google Apps Script backend
 *
 * Deploy as a Web App bound to a Google Sheet:
 *   Extensions → Apps Script → paste this file → Deploy → New deployment
 *   Type: Web app | Execute as: Me | Who has access: Anyone
 *
 * Copy the resulting /exec URL into config.js (see config.example.js) for
 * BOTH index.html and analysis/scoring-calculator.html.
 *
 * Expects four tabs in the bound Spreadsheet (created automatically on
 * first write if missing): Nominations, CoordinatorScores, ObjectiveData,
 * SelfEvidence, Winners.
 *
 * This script was reconstructed to match the exact request/response shape
 * used by index.html and analysis/scoring-calculator.html. If your real
 * production deployment already does something different (extra
 * validation, duplicate-checking, etc.), keep using that one — this is a
 * working starting point for schools setting this system up fresh.
 */

function sheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}

function rowsAsObjects_(sh) {
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  var headers = data[0];
  return data.slice(1).map(function(row) {
    var obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function doPost(e) {
  var payload = JSON.parse(e.postData.contents);

  if (payload.type === 'nomination') {
    var sh = sheet_('Nominations', ['Timestamp','nominator','division','nominee','observed','contexts','evidences','weightSum','example','month']);
    sh.appendRow([new Date(), payload.nominator, payload.division, payload.nominee, payload.observed,
                  payload.contexts, payload.evidences, payload.weightSum, payload.example, payload.month]);

  } else if (payload.type === 'selfevidence') {
    var sh2 = sheet_('SelfEvidence', ['Timestamp','teacher','division','contributions','month']);
    sh2.appendRow([new Date(), payload.teacher, payload.division, payload.contributions, payload.month]);

  } else if (payload.type === 'coordinator') {
    var sh3 = sheet_('CoordinatorScores', ['Timestamp','scorer','teacher','division','i1','i2','i3','i4','i5','i6','subtotal','notObserved','month']);
    sh3.appendRow([new Date(), payload.scorer, payload.teacher, payload.division,
                   payload.i1, payload.i2, payload.i3, payload.i4, payload.i5, payload.i6,
                   payload.subtotal, payload.notObserved, payload.month]);

  } else if (payload.type === 'winner') {
    var sh4 = sheet_('Winners', ['Timestamp','month','division','teacher','score']);
    sh4.appendRow([new Date(), payload.month, payload.division, payload.teacher, payload.score]);
  }

  return ContentService.createTextOutput(JSON.stringify({result: 'success'}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var action = e.parameter.action;
  var month = e.parameter.month;

  if (action === 'shortlist') {
    // Minimal shortlist endpoint — returns empty so the frontend falls back
    // to showing the full wing roster. Wire this up to real shortlist logic
    // (e.g. computed from Nominations tab) if you want the auto-shortlist
    // to appear in index.html before scoring opens.
    return ContentService.createTextOutput(JSON.stringify({primary: [], secondary: [], comparison: []}))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'all') {
    var noms = rowsAsObjects_(sheet_('Nominations', ['Timestamp','nominator','division','nominee','observed','contexts','evidences','weightSum','example','month']))
      .filter(function(r){ return String(r.month) === month; });
    var coord = rowsAsObjects_(sheet_('CoordinatorScores', ['Timestamp','scorer','teacher','division','i1','i2','i3','i4','i5','i6','subtotal','notObserved','month']))
      .filter(function(r){ return String(r.month) === month; });
    var obj = rowsAsObjects_(sheet_('ObjectiveData', ['Timestamp','teacher','attendance','timely','complaints','month']))
      .filter(function(r){ return String(r.month) === month; });
    var selfEv = rowsAsObjects_(sheet_('SelfEvidence', ['Timestamp','teacher','division','contributions','month']))
      .filter(function(r){ return String(r.month) === month; });
    var winners = rowsAsObjects_(sheet_('Winners', ['Timestamp','month','division','teacher','score']));

    return ContentService.createTextOutput(JSON.stringify({
      nominations: noms, coordinator: coord, objective: obj, selfEvidence: selfEv, winners: winners
    })).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({error: 'unknown action'}))
    .setMimeType(ContentService.MimeType.JSON);
}
