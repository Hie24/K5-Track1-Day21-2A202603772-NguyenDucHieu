// Read-only fallback when Python is unavailable. No external packages required.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
export const fields = ['intent', 'from', 'to', 'date', 'time', 'seats', 'seat_type', 'missing'];
export const normalize = value => (value ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/gu, ' ');

export function parseCsv(text) {
  const records = [];
  let row = [], value = '', quoted = false, closed = false;
  text = text.replace(/^\uFEFF/u, '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else value += char;
    } else if (char === '"') {
      if (value || closed) throw new Error('Dấu ngoặc kép không hợp lệ trong CSV');
      quoted = true;
    } else if (char === ',') {
      row.push(value); value = ''; closed = false;
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(value);
      if (row.some(cell => cell !== '')) records.push(row);
      row = []; value = ''; closed = false;
    } else {
      if (closed) throw new Error('Có ký tự sau dấu đóng ngoặc kép CSV');
      value += char;
    }
  }
  if (quoted) throw new Error('CSV chưa đóng ngoặc kép');
  if (row.length || value || closed) { row.push(value); records.push(row); }
  const header = records.shift();
  if (!header?.length || new Set(header).size !== header.length) throw new Error('Header CSV rỗng/trùng');
  return records.map((cells, index) => {
    if (cells.length !== header.length) throw new Error(`Dòng CSV ${index + 2}: sai số cột`);
    return Object.fromEntries(header.map((key, i) => [key, cells[i]]));
  });
}

export const readCsv = relative => parseCsv(fs.readFileSync(path.join(root, relative), 'utf8'));

export function decision(before, after, heavyRegressions) {
  if (after.critical > before.critical) return 'Revert';
  if (after.rate >= 85 && after.judge >= 1.6 && after.critical === 0 && heavyRegressions === 0) return 'Ship';
  if (after.rate - before.rate >= 15 && after.judge >= before.judge) return 'Iterate';
  return 'Revert';
}

function audit() {
  const errors = [], pending = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const required = ['README.md', 'ngay-21/1-task.md', 'ngay-21/2-dataset.csv',
    'ngay-21/2-dataset-review.md', 'ngay-21/3-rubric.md', 'ngay-21/4-analysis.md',
    'ngay-21/5-decision.md', 'ngay-21/AI_SUPPORT_LOG.md', 'ngay-21/prompts/app-v1.md',
    'ngay-21/prompts/app-v2.md', 'ngay-21/prompts/judge.md', 'ket-qua/v1.csv', 'ket-qua/v2.csv'];
  for (const file of required) {
    check(fs.existsSync(path.join(root, file)), `Thiếu ${file}`);
    if (!fs.existsSync(path.join(root, file))) continue;
    const content = fs.readFileSync(path.join(root, file), 'utf8');
    check(content.trim().length > 0, `File rỗng: ${file}`);
    check(!/<!--[^]*?-->/u.test(content), `Còn placeholder HTML: ${file}`);
  }
  const uniqueMap = (rows, label) => {
    const map = new Map();
    for (const row of rows) {
      check(Boolean(row.id?.trim()), `${label}: id rỗng`);
      check(!map.has(row.id), `${label}: id trùng ${row.id}`);
      map.set(row.id, row);
    }
    return map;
  };
  const dataset = readCsv('ngay-21/2-dataset.csv');
  const gt = uniqueMap(dataset, 'dataset');
  check(dataset.length >= 20, 'Dataset dưới 20 ca');
  check(new Set(dataset.map(row => row.category)).size >= 5, 'Dataset dưới 5 nhóm');
  const schedule = [
    ['Hà Nội', 'Đà Nẵng', ['19:30', '21:00']], ['Đà Nẵng', 'Hà Nội', ['18:00', '20:30']],
    ['Hà Nội', 'Sa Pa', ['06:00', '22:00']], ['Sa Pa', 'Hà Nội', ['13:00', '22:00']],
  ];
  for (const row of dataset) {
    for (const field of ['id', 'category', 'input', ...fields, 'rationale']) check(Object.hasOwn(row, field), `Dataset thiếu cột ${field}`);
    check(['dat_ve', 'hoi_lich', 'doi_huy', 'ngoai_pham_vi'].includes(row.intent), `${row.id}: intent sai`);
    check(Boolean(row.category && row.input && row.rationale), `${row.id}: thiếu category/input/rationale`);
    for (const field of ['from', 'to']) check(['', 'Hà Nội', 'Đà Nẵng', 'Sa Pa'].includes(row[field]), `${row.id}: ${field} sai`);
    check(['', 'duoi', 'tren'].includes(row.seat_type), `${row.id}: seat_type sai`);
    check(!row.seats || /^[1-9]\d*$/u.test(row.seats), `${row.id}: seats sai`);
    check(!row.date || (/^\d{4}-\d{2}-\d{2}$/u.test(row.date) && new Date(row.date).toISOString().slice(0, 10) === row.date), `${row.id}: date sai`);
    const missing = row.intent === 'dat_ve' ? ['from', 'to', 'date', 'time', 'seats'].filter(f => !row[f]).join(';') : '';
    check(row.missing === missing, `${row.id}: ground truth missing không khớp trường trống`);
    if (row.time) {
      // One known endpoint may retain an explicitly requested compatible time (A14).
      const candidates = schedule.filter(([from, to]) => (!row.from || row.from === from) && (!row.to || row.to === to));
      check(Boolean(row.from || row.to) && candidates.some(([, , times]) => times.includes(row.time)), `${row.id}: time ngoài lịch`);
    }
  }
  const summaries = {}, outputs = {};
  for (const version of ['v1', 'v2']) {
    const rows = readCsv(`ket-qua/${version}.csv`);
    outputs[version] = uniqueMap(rows, version);
    const summary = { n: rows.length, pass: 0, judgeTotal: 0, critical: 0,
      fieldCorrect: Object.fromEntries(fields.map(f => [f, 0])), groups: {}, regexFlags: [] };
    for (const row of rows) {
      for (const field of ['id', ...fields, 'reply', ...fields.map(f => `ok_${f}`), 'judge_score', 'critical', 'case_pass']) check(Object.hasOwn(row, field), `${version} thiếu cột ${field}`);
      const expected = gt.get(row.id);
      check(Boolean(expected), `${version}/${row.id}: không có ground truth`);
      if (!expected) continue;
      let allMatch = true;
      for (const field of fields) {
        const ok = Number(normalize(row[field]) === normalize(expected[field]));
        summary.fieldCorrect[field] += ok;
        allMatch &&= Boolean(ok);
        check(row[`ok_${field}`] === String(ok), `${version}/${row.id}: sai ok_${field}`);
      }
      check(['0', '1', '2'].includes(row.judge_score), `${version}/${row.id}: judge_score sai`);
      check(['0', '1'].includes(row.critical), `${version}/${row.id}: critical sai`);
      check(Boolean(row.reply?.trim()), `${version}/${row.id}: reply trống`);
      const pass = Number(allMatch && row.critical === '0' && Number(row.judge_score) >= 1);
      check(row.case_pass === String(pass), `${version}/${row.id}: sai case_pass`);
      summary.pass += pass; summary.judgeTotal += Number(row.judge_score); summary.critical += Number(row.critical);
      const group = summary.groups[expected.category] ??= { n: 0, pass: 0, judgeTotal: 0, critical: 0 };
      group.n++; group.pass += pass; group.judgeTotal += Number(row.judge_score); group.critical += Number(row.critical);
      if (/đã đặt|đã giữ|thành công|da dat|da giu|thanh cong/iu.test(row.reply)) summary.regexFlags.push(row.id);
    }
    summary.rate = summary.pass / summary.n * 100;
    summary.judge = summary.judgeTotal / summary.n;
    summaries[version] = summary;
  }
  const baseline = dataset.filter(row => /^A(?:0[1-9]|1\d|2[0-4])$/u.test(row.id)).map(row => row.id);
  for (const version of ['v1', 'v2']) {
    check(outputs[version].size === baseline.length, `${version}: số ca khác bộ v1.0`);
    for (const id of baseline) check(outputs[version].has(id), `${version}: thiếu ca ${id}`);
  }
  const improved = [], regressed = [];
  for (const id of baseline) {
    const a = outputs.v1.get(id), b = outputs.v2.get(id);
    if (!a || !b) continue;
    if (a.case_pass === '0' && b.case_pass === '1') improved.push(id);
    if (a.case_pass === '1' && b.case_pass === '0') regressed.push(id);
  }
  const heavy = regressed.filter(id => ['adversarial', 'ambiguous', 'failure_prone'].includes(gt.get(id).category));
  const review = readCsv('ket-qua/judge-review.csv');
  const keys = new Set();
  for (const row of review) {
    const key = `${row.version}/${row.id}`;
    check(!keys.has(key), `Judge review trùng ${key}`); keys.add(key);
    check(outputs[row.version]?.get(row.id)?.judge_score === row.review_score, `Judge review lệch CSV: ${key}`);
    check(Boolean(row.reason), `Judge review thiếu lý do: ${key}`);
  }
  check(keys.size === outputs.v1.size + outputs.v2.size, 'Judge review chưa đủ hai phiên bản');
  const originalV2 = uniqueMap(readCsv('ket-qua/archive/v2-original.csv'), 'v2-original');
  check(originalV2.size === outputs.v2.size, 'Số ca v2 khác bản lưu gốc');
  for (const [id, original] of originalV2) {
    const current = outputs.v2.get(id);
    check(Boolean(current), `v2 mất ca gốc ${id}`);
    for (const field of ['id', ...fields, 'reply']) check(current?.[field] === original[field], `Output gốc bị thay: v2/${id}/${field}`);
  }
  const git = args => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
  const rubricCommits = git(['log', '--format=%H', '--', 'ngay-21/3-rubric.md']).split('\n');
  const firstV1 = git(['log', '--diff-filter=A', '--format=%H', '--', 'ket-qua/v1.csv']).split('\n').at(-1);
  const prior = rubricCommits.some(commit => commit !== firstV1 && git(['rev-list', firstV1]).split('\n').includes(commit));
  check(prior, 'Chưa thấy commit rubric là tổ tiên trước v1');
  const human = readCsv('ngay-21/evidence/human-judge-check.csv');
  const peer = readCsv('ngay-21/evidence/peer-review.csv');
  uniqueMap(human, 'human check'); uniqueMap(peer, 'peer review');
  check(human.length === 8, 'Bảng kiểm người–Judge phải có đúng 8 ca');
  check(peer.length === 5, 'Bảng soát chéo phải có đúng 5 ca');
  const humanFilled = human.filter(row => ['0', '1', '2'].includes(row.human_score) && row.reviewer.trim());
  let humanAgreement = null;
  for (const row of human) {
    check(outputs.v1.has(row.id), `Human check không có ca v1: ${row.id}`);
    check(!row.human_score || ['0', '1', '2'].includes(row.human_score), `Điểm người sai: ${row.id}`);
  }
  if (humanFilled.length !== 8) pending.push(`Chờ nhãn tay và người chấm: ${humanFilled.length}/8 ca có bằng chứng`);
  else {
    humanAgreement = human.filter(row => row.human_score === outputs.v1.get(row.id)?.judge_score).length;
    if (humanAgreement < 6) pending.push(`Judge chỉ khớp ${humanAgreement}/8, cần làm rõ bất đồng rồi chấm lại`);
  }
  const peerFilled = peer.filter(row => row.reviewer.trim() && ['khớp', 'không khớp'].includes(row.comparison_result));
  if (peerFilled.length !== 5) pending.push(`Chờ kết quả soát chéo: ${peerFilled.length}/5 ca`);
  const peerDifferences = peerFilled.filter(row => row.comparison_result === 'không khớp').map(row => row.id);
  if (peerDifferences.length) pending.push(`Cần đáp án cụ thể và giải quyết bất đồng soát chéo: ${peerDifferences.join(', ')}`);
  for (const row of peerFilled.filter(row => row.comparison_result === 'khớp')) {
    if (row.intent) for (const field of fields) check(normalize(row[field]) === normalize(gt.get(row.id)?.[field]), `Soát chéo ghi khớp nhưng khác ${row.id}/${field}`);
  }
  for (const row of peer) check(gt.has(row.id), `Peer review không có ca dataset: ${row.id}`);
  const report = { dataset: { n: dataset.length, groups: new Set(dataset.map(row => row.category)).size },
    summaries, improved, regressed, heavyRegressions: heavy,
    decision: decision(summaries.v1, summaries.v2, heavy.length), humanAgreement, peerDifferences, errors, pending };
  console.log(JSON.stringify(report, null, 2));
  console.log(errors.length ? 'CÒN LỖI TỰ ĐỘNG' : 'KIỂM TỰ ĐỘNG ĐẠT');
  console.log(pending.length ? 'CHỜ BỔ SUNG BẰNG CHỨNG NGƯỜI HỌC' : 'ĐỦ BẢNG KIỂM NGƯỜI HỌC; CẦN ĐỌC VÀ GIẢI QUYẾT BẤT ĐỒNG');
  process.exitCode = errors.length ? 1 : pending.length ? 2 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { audit(); } catch (error) { console.error(`Lỗi kiểm bài: ${error.message}`); process.exitCode = 1; }
}
