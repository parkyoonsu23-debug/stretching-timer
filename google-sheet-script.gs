// 스트레칭·운동 타이머 → Google 시트
// 시트의 [확장 프로그램 > Apps Script]에 이 내용을 붙여 넣고
// [배포 > 새 배포 > 웹 앱]에서 실행 사용자 '나', 액세스 권한 '모든 사용자'로 배포한 뒤
// 나온 /exec 주소를 앱의 '기록' 탭에 넣습니다. 그 주소를 아는 사람은 누구나 시트에 줄을 쓸 수 있으니 공개하지 마세요.

const SETS = '세트기록';
const DONE = '운동완료';
const SETS_HEAD = ['식별값', '날짜', '루틴', '운동', '구분', '세트', '무게(kg)', '횟수', '목표 횟수'];
const DONE_HEAD = ['식별값', '날짜', '루틴'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.app !== 'stretch-timer' || !Array.isArray(data.sets) || !Array.isArray(data.done)) return reply(false);
    // 세트: 이번에 받은 (운동한 시각, 운동)의 줄만 바꿔 쓰고, 나머지 예전 줄은 남겨 둡니다
    // 앱에서 지운 날(removed)은 시트에서도 지웁니다
    merge(SETS, SETS_HEAD, data.sets, function (r) { return r[0] + '|' + r[3]; }, data.removed);
    merge(DONE, DONE_HEAD, data.done, function (r) { return r[0] + '|' + r[2]; }, data.removedDone);
    return reply(true);
  } catch (err) {
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

function merge(name, head, rows, keyOf, removed) {
  const gone = {};
  (removed || []).forEach(function (t) { gone[t] = true; });
  if (!rows.length && !Object.keys(gone).length) return;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  const old = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, head.length).getValues() : [];
  const fresh = rows.map(function (r) { return head.map(function (_, i) { return clean(r[i]); }); });
  const replaced = {};
  fresh.forEach(function (r) { replaced[keyOf(r)] = true; });
  const all = old.filter(function (r) { return !replaced[keyOf(r)] && !gone[r[0]]; }).concat(fresh);
  all.sort(function (a, b) { return a[0] - b[0]; });
  sheet.clearContents();
  sheet.getRange(1, 1, 1, head.length).setValues([head]);
  sheet.setFrozenRows(1);
  if (!all.length) return;
  sheet.getRange(2, 2, all.length, 1).setNumberFormat('@');  // 날짜는 적힌 그대로
  sheet.getRange(2, 1, all.length, head.length).setValues(all);
}

// 수식으로 읽히는 글자는 그냥 글자로 넣습니다
function clean(v) {
  if (typeof v === 'number') return v;
  const s = String(v == null ? '' : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
